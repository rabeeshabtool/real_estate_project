"use server"

import { prisma as db } from "@/lib/db"

export async function getDashboardSummary() {
    try {
        // 1. Total Collections (Sum of all payments)
        const totalCollections = await db.payment.aggregate({
            _sum: { amount: true }
        });

        // 2. Inventory Stats
        const inventoryStats = await db.inventory.groupBy({
            by: ['status'],
            _count: { _all: true }
        });

        // 3. Outstanding Balance (Total Price of SOLD/BOOKED - Total Payments)
        const activeUnitsPrice = await db.inventory.aggregate({
            where: {
                status: { in: ["BOOKED", "SOLD"] }
            },
            _sum: { price: true }
        });

        // 4. Project Count
        const projectCount = await db.project.count();

        // 5. Total Transfers
        const totalTransfers = await (db as any).transferLog.count();

        // 6. Recent Expiring Holds Count
        const expiringHoldsCount = await db.booking.count({
            where: {
                holdExpiresAt: {
                    gt: new Date(),
                    lt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // Next 48 hours
                }
            }
        });

        const totalValueRecovered = Number(totalCollections._sum.amount || 0);
        let formattedValue = "₨ 0";
        if (totalValueRecovered >= 1_000_000_000) {
            formattedValue = `₨ ${(totalValueRecovered / 1_000_000_000).toFixed(1)}B`;
        } else if (totalValueRecovered >= 1_000_000) {
            formattedValue = `₨ ${(totalValueRecovered / 1_000_000).toFixed(1)}M`;
        } else {
            formattedValue = `₨ ${(totalValueRecovered / 1000).toFixed(1)}K`;
        }

        const stats = {
            projectCount,
            totalValue: formattedValue,
            totalCollections: totalValueRecovered,
            inventory: {
                total: inventoryStats.reduce((acc, curr) => acc + curr._count._all, 0),
                sold: inventoryStats.find(s => s.status === "SOLD")?._count._all || 0,
                booked: inventoryStats.find(s => s.status === "BOOKED")?._count._all || 0,
                available: inventoryStats.find(s => s.status === "AVAILABLE")?._count._all || 0,
                onHold: inventoryStats.find(s => s.status === "ON_HOLD")?._count._all || 0,
            },
            outstandingBalance: Number(activeUnitsPrice._sum.price || 0) - totalValueRecovered,
            totalTransfers,
            expiringHoldsCount
        };

        return stats;
    } catch (error) {
        console.error("Failed to fetch dashboard summary:", error);
        return {
            projectCount: 0,
            totalValue: "₨ 0",
            totalCollections: 0,
            inventory: { total: 0, sold: 0, booked: 0, available: 0, onHold: 0 },
            outstandingBalance: 0,
            totalTransfers: 0,
            expiringHoldsCount: 0
        };
    }
}
