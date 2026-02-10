"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getProjectDetail(id: string) {
    try {
        const project = await db.project.findUnique({
            where: { id },
            include: {
                builder: true,
                phases: {
                    include: {
                        blocks: {
                            include: {
                                _count: {
                                    select: { inventory: true }
                                }
                            }
                        }
                    }
                },
                _count: {
                    select: { inventory: true }
                }
            }
        })
        return project
    } catch (error) {
        console.error("Failed to fetch project detail:", error)
        return null
    }
}

export async function addPhase(projectId: string, name: string) {
    try {
        await db.phase.create({
            data: {
                name,
                projectId
            }
        })
        revalidatePath(`/projects/${projectId}`)
        return { success: true }
    } catch (error) {
        return { success: false, error: "Failed to add phase" }
    }
}

export async function addBlock(phaseId: string, projectId: string, name: string) {
    try {
        await db.block.create({
            data: {
                name,
                phaseId
            }
        })
        revalidatePath(`/projects/${projectId}`)
        return { success: true }
    } catch (error) {
        return { success: false, error: "Failed to add block" }
    }
}

export async function deletePhase(id: string, projectId: string) {
    try {
        await db.phase.delete({
            where: { id }
        })
        revalidatePath(`/projects/${projectId}`)
        return { success: true }
    } catch (error) {
        return { success: false, error: "Phase cannot be deleted (may contain blocks or units)" }
    }
}

export async function deleteBlock(id: string, projectId: string) {
    try {
        await db.block.delete({
            where: { id }
        })
        revalidatePath(`/projects/${projectId}`)
        return { success: true }
    } catch (error) {
        return { success: false, error: "Block cannot be deleted (may contain units)" }
    }
}
