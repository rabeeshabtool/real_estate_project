"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"
// SQLite does not support native enums, using string

export async function createBuilder(data: {
    name: string
    type: string
    projectLimit: number
    regNumber?: string
}) {
    try {
        // Generate Sequential ID: KB-BLD-XXX
        const count = await db.builder.count()
        const formattedId = `KB-BLD-${(count + 1).toString().padStart(3, '0')}`

        const builder = await db.builder.create({
            data: {
                builderIdFormatted: formattedId,
                name: data.name,
                type: data.type,
                projectLimit: data.projectLimit,
                regNumber: data.regNumber,
                status: "ACTIVE"
            }
        })

        revalidatePath("/admin/builders")
        return { success: true, builder }
    } catch (error: any) {
        console.error("Failed to create builder:", error)
        return { success: false, error: error.message }
    }
}

export async function getBuilders() {
    try {
        // Ensure this is called with Super Admin privileges
        // The db.ts extension will handle the bypass if IS_SUPER_ADMIN is true
        const builders = await db.builder.findMany({
            include: {
                _count: {
                    select: { projects: true, inventory: true }
                }
            },
            orderBy: { createdAt: "desc" }
        })
        return builders
    } catch (error) {
        console.error("Failed to fetch builders:", error)
        return []
    }
}

export async function updateBuilderStatus(id: string, status: string) {
    try {
        await db.builder.update({
            where: { id },
            data: { status }
        })
        revalidatePath("/admin/builders")
        return { success: true }
    } catch (error: any) {
        console.error("Failed to update builder status:", error)
        return { success: false, error: error.message }
    }
}

export async function getGlobalMetrics() {
    try {
        // Overall platform metrics
        const [totalBuilders, totalProjects, totalUnits, totalRecoveredAgg] = await Promise.all([
            db.builder.count(),
            db.project.count(),
            db.inventory.count(),
            (db as any).payment.aggregate({ _sum: { amount: true } })
        ])

        return {
            totalBuilders,
            totalProjects,
            totalUnits,
            totalRecovered: totalRecoveredAgg._sum.amount || 0
        }
    } catch (error) {
        console.error("Failed to fetch global metrics:", error)
        return null
    }
}
