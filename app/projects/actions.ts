"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"
// ProjectType is not an enum in SQLite schema
import { auth } from "@/auth"

export async function createProject(data: any) {
    try {
        const session = await auth();
        // If not authenticated or no builderId (Super Admin exception logic might be needed, but usually Super Admin doesn't create projects *as* a builder without selecting one. 
        // For now, assume User has builderId as per schema).

        if (!session?.user?.builderId && session?.user?.role !== "SUPER_ADMIN") {
            throw new Error("Unauthorized: No Builder Context");
        }

        // 1. Get the Builder internal ID and Project Limit
        // If Super Admin, we might need a way to select which builder. 
        // But assuming for now current user context.
        const builderId = session?.user?.builderId;

        if (!builderId) {
            // Handle Super Admin case where they might need to specify builderId in `data`.
            // For strict segregation, lets throw if no builderId is found in session for now.
            throw new Error("Builder context missing.");
        }

        const builder = await db.builder.findUnique({
            where: { id: builderId },
            select: { id: true, projectLimit: true }
        });

        if (!builder) {
            throw new Error("Builder not found");
        }

        // 2. Check Project Limit
        const currentProjectCount = await db.project.count({
            where: { builderId: builder.id }
        });

        if (currentProjectCount >= builder.projectLimit) {
            throw new Error(`Project limit reached (${builder.projectLimit}). Please contact support to upgrade.`);
        }

        // 3. Generate Sequential ID: KB-PRJ-[TYPE-CODE]-[SEQUENCE]
        const typeMapping: Record<string, string> = {
            HOUSING_SOCIETY: "HS",
            APARTMENT: "AC",
            VILLA: "VL",
            COMMERCIAL: "CM",
            MIXED_USE: "MU"
        };

        const typeCode = typeMapping[data.type] || "XX";
        const nextSequence = (currentProjectCount + 1).toString().padStart(3, '0');
        // We might want to use the Builder's actual code (formatted ID) prefix instead of hardcoded 'KB'.
        // But for now keeping legacy format logic or improved:
        const formattedId = `PRJ-${typeCode}-${nextSequence}`;

        // 4. Create Project
        const project = await db.project.create({
            data: {
                projectIdFormatted: formattedId,
                name: data.name,
                type: data.type,
                launchStatus: data.launchStatus,
                possessionStatus: data.possessionStatus,
                nocStatus: data.nocStatus,
                totalLandArea: data.totalLandArea,
                description: data.description,
                city: data.city,
                area: data.area,
                address: data.address,
                builderId: builder.id
            }
        });

        revalidatePath("/projects");
        return { success: true, project };
    } catch (error: any) {
        console.error("Failed to create project:", error);
        return { success: false, error: error.message };
    }
}

export async function getProjects() {
    try {
        // lib/db.ts automatically filters by builderId from session
        const projects = await db.project.findMany({
            include: {
                builder: true,
                _count: {
                    select: { inventory: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return projects;
    } catch (error) {
        console.error("Failed to fetch projects:", error);
        return [];
    }
}

export async function getDashboardStats() {
    try {
        const [
            builderCount,
            projectCount,
            totalUnits,
            soldUnits,
            totalRecoveredAgg,
            totalTransfers,
            expiringHoldsCount
        ] = await Promise.all([
            db.builder.count(),
            db.project.count(),
            db.inventory.count(),
            db.inventory.count({ where: { status: "SOLD" } }),
            (db as any).payment.aggregate({ _sum: { amount: true } }),
            (db as any).transferLog.count(),
            db.booking.count({
                where: {
                    holdExpiresAt: {
                        gt: new Date(),
                        lt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // Next 48 hours
                    }
                }
            })
        ]);

        const totalValueRecovered = Number(totalRecoveredAgg._sum.amount || 0);
        const inventorySoldPercent = totalUnits > 0 ? (soldUnits / totalUnits) * 100 : 0;

        // Format total value
        let formattedValue = "₨ 0";
        if (totalValueRecovered >= 1_000_000_000) {
            formattedValue = `₨ ${(totalValueRecovered / 1_000_000_000).toFixed(1)}B`;
        } else if (totalValueRecovered >= 1_000_000) {
            formattedValue = `₨ ${(totalValueRecovered / 1_000_000).toFixed(1)}M`;
        } else {
            formattedValue = `₨ ${(totalValueRecovered / 1000).toFixed(1)}K`;
        }

        return {
            builderCount,
            projectCount,
            totalValue: formattedValue,
            inventorySold: `${inventorySoldPercent.toFixed(1)}%`,
            totalTransfers,
            expiringHoldsCount
        };
    } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
        return {
            builderCount: 0,
            projectCount: 0,
            totalValue: "₨ 0",
            inventorySold: "0%",
            totalTransfers: 0,
            expiringHoldsCount: 0
        };
    }
}

export async function getRecentTransactions() {
    try {
        const bookings = await db.booking.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            include: {
                unit: {
                    include: {
                        project: true,
                        block: true
                    }
                }
            }
        });
        return bookings;
    } catch (error) {
        console.error("Failed to fetch recent transactions:", error);
        return [];
    }
}

export async function getExpiringHolds() {
    try {
        const holds = await db.booking.findMany({
            where: {
                holdExpiresAt: {
                    not: null,
                    gt: new Date()
                }
            },
            take: 3,
            orderBy: { holdExpiresAt: "asc" },
            include: {
                unit: {
                    include: {
                        project: true
                    }
                }
            }
        });
        return holds;
    } catch (error) {
        console.error("Failed to fetch expiring holds:", error);
        return [];
    }
}

export async function getActiveBuilder() {
    try {
        const session = await auth();
        const builderId = session?.user?.builderId;

        if (!builderId) return null;

        const builder = await db.builder.findUnique({
            where: { id: builderId }
        });
        return builder;
    } catch (error) {
        console.error("Failed to fetch active builder:", error);
        return null;
    }
}
