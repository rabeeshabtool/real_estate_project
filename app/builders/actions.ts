"use server"

import { prisma as db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createBuilder(data: any) {
    try {
        // Generate KB-BLD-XXX format
        const count = await db.builder.count();
        const nextIdNumber = (count + 1);
        const formattedId = `KB-BLD-${nextIdNumber.toString().padStart(3, '0')}`;

        const builder = await db.builder.create({
            data: {
                builderIdFormatted: formattedId,
                name: data.builder_name,
                type: data.builder_type,
                regNumber: data.registration_number,
                ntn: data.ntn,
                strn: data.strn,
                yearEstablished: data.year_established ? parseInt(data.year_established) : undefined,
                projectLimit: data.project_limit,
                bankName: data.bank_name,
                accountTitle: data.account_title,
                accountNumber: data.account_number,
            }
        })

        revalidatePath("/builders")
        return { success: true, builder }
    } catch (error: any) {
        console.error("Failed to create builder:", error)
        return { success: false, error: error.message }
    }
}
