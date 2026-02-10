"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"

const TENANT_COOKIE_NAME = "x-tenant-id"
const ADMIN_BYPASS_COOKIE_NAME = "x-admin-bypass"

export async function setTenant(tenantId: string) {
    const cookieStore = await cookies()
    cookieStore.set(TENANT_COOKIE_NAME, tenantId, {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7 // 1 week
    })
    revalidatePath("/")
    return { success: true }
}

export async function getTenant() {
    const cookieStore = await cookies()
    return cookieStore.get(TENANT_COOKIE_NAME)?.value || process.env.NEXT_PUBLIC_DEMO_BUILDER_ID || "KB-BLD-001"
}

export async function setAdminBypass(enabled: boolean) {
    const cookieStore = await cookies()
    if (enabled) {
        cookieStore.set(ADMIN_BYPASS_COOKIE_NAME, "true", {
            path: "/",
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 // 1 day
        })
    } else {
        cookieStore.delete(ADMIN_BYPASS_COOKIE_NAME)
    }
    revalidatePath("/")
    return { success: true }
}

export async function getAdminBypass() {
    const cookieStore = await cookies()
    return cookieStore.get(ADMIN_BYPASS_COOKIE_NAME)?.value === "true"
}
