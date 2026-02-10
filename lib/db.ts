// lib/db.ts
import "server-only"
import { PrismaClient } from "@prisma/client"
import { auth } from "@/auth"

// ------------------------
// Tenant Context
// ------------------------
async function getTenantContext() {
  try {
    const session = await auth()
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()

    const cookieTenantId = cookieStore.get("x-tenant-id")?.value
    const isAdminBypass = cookieStore.get("x-admin-bypass")?.value === "true"

    const currentBuilderId =
      session?.user?.builderId || cookieTenantId || process.env.NEXT_PUBLIC_DEMO_BUILDER_ID || "KB-BLD-001"
    const isSuperAdmin = session?.user?.role === "SUPER_ADMIN"

    return { currentBuilderId, isSuperAdmin, isAdminBypass }
  } catch {
    return {
      currentBuilderId: process.env.NEXT_PUBLIC_DEMO_BUILDER_ID || "KB-BLD-001",
      isSuperAdmin: false,
      isAdminBypass: false,
    }
  }
}

// ------------------------
// Prisma Singleton
// ------------------------

const prismaClientSingleton = () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set")
  }

  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error"] : ["error"],
  }).$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const { currentBuilderId, isSuperAdmin, isAdminBypass } = await getTenantContext()

          const filteredOps = [
            "findMany",
            "findFirst",
            "count",
            "updateMany",
            "deleteMany",
            "findUnique",
            "findUniqueOrThrow",
            "aggregate",
          ]

          // Super admin with bypass enabled sees everything
          if (isSuperAdmin && isAdminBypass) return query(args)

          // If not in operations we care about, skip
          if (!filteredOps.includes(operation)) return query(args)

          // Builders table: regular users only see their own, Super Admin sees all IF in bypass
          // Actually if not super admin, they should only see their own builder record.
          if (model === "Builder") {
            if (isSuperAdmin && isAdminBypass) return query(args)
            const extendedArgs = { ...(args as any) }
            extendedArgs.where = { ...(extendedArgs.where || {}), builderIdFormatted: currentBuilderId }
            return query(extendedArgs)
          }
          const extendedArgs = { ...(args as any) }

          const builderFilter = { id: currentBuilderId }

          if (["Project", "Inventory", "Investor"].includes(model as string)) {
            extendedArgs.where = { ...(extendedArgs.where || {}), builder: builderFilter }
          } else if (["Booking", "TransferLog", "Phase"].includes(model as string)) {
            extendedArgs.where = { ...(extendedArgs.where || {}), unit: { builder: builderFilter } }
          } else if (model === "Payment") {
            extendedArgs.where = { ...(extendedArgs.where || {}), booking: { unit: { builder: builderFilter } } }
          } else if (model === "Block") {
            extendedArgs.where = { ...(extendedArgs.where || {}), phase: { project: { builder: builderFilter } } }
          } else if (model === "LandDetail") {
            extendedArgs.where = { ...(extendedArgs.where || {}), project: { builder: builderFilter } }
          }

          return query(extendedArgs)
        },
      },
    },
  })
}

declare global {
  var prisma: ReturnType<typeof prismaClientSingleton> | undefined
}

export const prisma = global.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== "production") global.prisma = prisma
