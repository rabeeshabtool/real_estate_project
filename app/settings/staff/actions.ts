"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createStaff(data: {
    name: string
    email: string
    role?: string
}) {
    try {
        const builderIdFormatted = process.env.NEXT_PUBLIC_DEMO_BUILDER_ID || "KB-BLD-001";

        // Find the actual builder record ID
        const builder = await (db as any).builder.findUnique({
            where: { builderIdFormatted }
        });

        if (!builder) {
            return { success: false, error: "Active builder entity not found" };
        }

        const user = await (db as any).user.create({
            data: {
                name: data.name,
                email: data.email,
                role: data.role || "STAFF",
                builderId: builder.id
            }
        });

        revalidatePath("/settings/staff")
        return { success: true, user };
    } catch (error: any) {
        console.error("Failed to create staff:", error);
        return { success: false, error: error.message };
    }
}

export async function getStaff() {
    try {
        // Data isolation is handled by db.ts extension
        const staff = await (db as any).user.findMany({
            orderBy: { createdAt: "desc" }
        });
        return staff;
    } catch (error) {
        console.error("Failed to fetch staff:", error);
        return [];
    }
}

export async function deleteStaff(id: string) {
    try {
        await (db as any).user.delete({
            where: { id }
        });
        revalidatePath("/settings/staff")
        return { success: true };
    } catch (error: any) {
        console.error("Failed to delete staff:", error);
        return { success: false, error: error.message };
    }
}

export async function updateStaffRole(id: string, role: string) {
    try {
        await (db as any).user.update({
            where: { id },
            data: { role }
        });
        revalidatePath("/settings/staff")
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update staff role:", error);
        return { success: false, error: error.message };
    }
}
