"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"
// UnitType and AvailabilityStatus are not enums in SQLite schema, using strings

export async function createInventory(data: any) {
    try {
        const currentBuilderIdFormatted = process.env.NEXT_PUBLIC_DEMO_BUILDER_ID || "KB-BLD-001";

        // 1. Get Builder ID
        const builder = await db.builder.findUnique({
            where: { builderIdFormatted: currentBuilderIdFormatted },
            select: { id: true }
        });

        if (!builder) throw new Error("Builder not found");

        // 2. Generate Sequential ID: KB-[TYPE-CODE]-[SEQUENCE]
        const typeMapping: Record<string, string> = {
            plot: "PL",
            file: "FL",
            flat: "FT",
            commercial: "CM"
        };
        const typeCode = typeMapping[data.unit_type] || "XX";

        const count = await db.inventory.count({
            where: { builderId: builder.id, unitType: data.unit_type.toUpperCase() }
        });
        const formattedId = `KB-${typeCode}-${(count + 1).toString().padStart(3, '0')}`;

        // 3. Extract attributes based on type
        const attributes: any = {};
        if (data.unit_type === "plot") {
            attributes.sizeSqYards = data.plot_size_sq_yards;
            attributes.category = data.plot_type;
        } else if (data.unit_type === "file") {
            attributes.fileType = data.file_type;
            attributes.fileStatus = data.file_status;
        } else if (data.unit_type === "flat") {
            attributes.bedrooms = data.bedroom_count;
            attributes.floor = data.floor_no;
        } else if (data.unit_type === "commercial") {
            attributes.frontage = data.frontage_ft;
        }
        attributes.grossAreaSqft = data.gross_area_sqft;

        // 4. Create Inventory record
        const inventory = await db.inventory.create({
            data: {
                unitIdFormatted: formattedId,
                unitType: data.unit_type.toUpperCase(),
                unitNumber: data.unit_no,
                status: "AVAILABLE",
                attributes: attributes,
                price: data.base_price,
                bookingAmount: data.base_price * 0.1, // Default 10% booking
                projectId: data.project_id,
                blockId: data.block_id,
                builderId: builder.id,
            }
        });

        revalidatePath("/inventory");
        return { success: true, inventory };
    } catch (error: any) {
        console.error("Failed to create inventory:", error);
        return { success: false, error: error.message };
    }
}

export async function getInventory() {
    try {
        const inventory = await db.inventory.findMany({
            include: {
                project: true,
                block: true,
            },
            orderBy: { createdAt: "desc" }
        });
        return inventory;
    } catch (error) {
        console.error("Failed to fetch inventory:", error);
        return [];
    }
}

export async function getProjectsAndBlocks() {
    try {
        const projects = await db.project.findMany({
            include: {
                phases: {
                    include: {
                        blocks: true
                    }
                }
            },
            orderBy: { name: "asc" }
        });
        return projects;
    } catch (error) {
        console.error("Failed to fetch projects/blocks:", error);
        return [];
    }
}
