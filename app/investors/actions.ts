"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createInvestor(data: any) {
    try {
        const currentBuilderIdFormatted = process.env.NEXT_PUBLIC_DEMO_BUILDER_ID || "KB-BLD-001";

        // 1. Get Builder ID
        const builder = await db.builder.findUnique({
            where: { builderIdFormatted: currentBuilderIdFormatted },
            select: { id: true }
        });

        if (!builder) throw new Error("Builder not found");

        // 2. Generate Sequential ID: KB-INV-XXX
        const count = await db.investor.count({
            where: { builderId: builder.id }
        });
        const formattedId = `KB-INV-${(count + 1).toString().padStart(3, '0')}`;

        // 3. Create Investor record
        const investor = await db.investor.create({
            data: {
                investorIdFormatted: formattedId,
                name: data.name,
                cnic: data.cnic,
                investmentAmount: data.investmentAmount,
                sharePercentage: data.sharePercentage,
                builderId: builder.id,
            }
        });

        revalidatePath("/investors");
        return { success: true, investor };
    } catch (error: any) {
        console.error("Failed to create investor:", error);
        return { success: false, error: error.message };
    }
}

export async function getInvestors() {
    try {
        const investors = await db.investor.findMany({
            include: {
                _count: {
                    select: { assignedInventory: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });
        return investors;
    } catch (error) {
        console.error("Failed to fetch investors:", error);
        return [];
    }
}

export async function assignInventoryToInvestor(unitId: string, investorId: string) {
    try {
        await db.inventory.update({
            where: { id: unitId },
            data: {
                investorId: investorId,
                status: "SOLD" // Investor-locked status
            }
        });

        revalidatePath("/inventory");
        revalidatePath("/investors");

        return { success: true };
    } catch (error: any) {
        console.error("Failed to assign inventory:", error);
        return { success: false, error: error.message };
    }
}

export async function getInvestorDetail(id: string) {
    try {
        const investor = await db.investor.findUnique({
            where: { id },
            include: {
                builder: true,
                assignedInventory: {
                    include: {
                        project: true,
                        block: true
                    },
                    orderBy: { createdAt: "desc" }
                }
            }
        })
        return investor
    } catch (error) {
        console.error("Failed to fetch investor detail:", error)
        return null
    }
}
