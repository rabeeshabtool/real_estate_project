"use server"

import { prisma as db } from "@/lib/db"

export async function getRecoveryReport() {
    try {
        const payments = await (db as any).payment.findMany({
            include: {
                booking: {
                    include: {
                        unit: {
                            include: {
                                project: true
                            }
                        }
                    }
                }
            }
        })

        // Group by project
        const projectRecovery: Record<string, { name: string, recovered: number, count: number }> = {}

        payments.forEach((p: any) => {
            const projectName = p.booking?.unit?.project?.name || "Unknown"
            const projectId = p.booking?.unit?.projectId || "unknown"

            if (!projectRecovery[projectId]) {
                projectRecovery[projectId] = { name: projectName, recovered: 0, count: 0 }
            }

            projectRecovery[projectId].recovered += parseFloat(p.amount.toString())
            projectRecovery[projectId].count += 1
        })

        return Object.values(projectRecovery)
    } catch (error) {
        console.error("Failed to fetch recovery report:", error)
        return []
    }
}

export async function getInventoryStats() {
    try {
        const units = await db.inventory.findMany({
            include: {
                project: true
            }
        })

        const stats: Record<string, {
            name: string,
            available: number,
            booked: number,
            onHold: number,
            sold: number
        }> = {}

        units.forEach(u => {
            const projectId = u.projectId
            const projectName = u.project.name

            if (!stats[projectId]) {
                stats[projectId] = {
                    name: projectName,
                    available: 0,
                    booked: 0,
                    onHold: 0,
                    sold: 0
                }
            }

            if (u.status === "AVAILABLE") stats[projectId].available++
            else if (u.status === "BOOKED") stats[projectId].booked++
            else if (u.status === "ON_HOLD") stats[projectId].onHold++
            else if (u.status === "SOLD") stats[projectId].sold++
        })

        return Object.values(stats)
    } catch (error) {
        console.error("Failed to fetch inventory stats:", error)
        return []
    }
}

export async function getOverallMetrics() {
    try {
        const [totalBuilders, totalProjects, totalUnits, totalPayments, totalInvestorUnits] = await Promise.all([
            db.builder.count(),
            db.project.count(),
            db.inventory.count(),
            (db as any).payment.aggregate({
                _sum: {
                    amount: true
                }
            }),
            db.inventory.count({
                where: { investorId: { not: null } }
            })
        ])

        return {
            totalBuilders,
            totalProjects,
            totalUnits,
            totalRecovered: totalPayments._sum.amount || 0,
            totalInvestorUnits
        }
    } catch (error) {
        console.error("Failed to fetch overall metrics:", error)
        return null
    }
}
