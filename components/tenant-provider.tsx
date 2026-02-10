"use client"

import * as React from "react"
import { getTenant, getAdminBypass, setTenant, setAdminBypass } from "@/lib/session"

type TenantContextType = {
    tenantId: string
    isSuperAdmin: boolean // Whether they have the ROLE
    isAdminBypass: boolean // Whether they enabled bypass
    userRole: string
    setTenant: (id: string) => Promise<void>
    setAdminBypass: (enabled: boolean) => Promise<void>
    isLoading: boolean
}

const TenantContext = React.createContext<TenantContextType | undefined>(undefined)

export function TenantProvider({
    children,
    userRole,
    userBuilderId
}: {
    children: React.ReactNode
    userRole: string
    userBuilderId: string | null
}) {
    const [tenantId, setTenantIdState] = React.useState("KB-BLD-001")
    const [isAdminBypass, setIsAdminBypassState] = React.useState(false)
    const [isLoading, setIsLoading] = React.useState(true)

    const isSuperAdmin = userRole === "SUPER_ADMIN"

    React.useEffect(() => {
        async function loadSession() {
            const [id, bypass] = await Promise.all([
                getTenant(),
                getAdminBypass()
            ])

            // If not super admin, force their actual builderId if it exists
            if (!isSuperAdmin && userBuilderId) {
                setTenantIdState(userBuilderId)
            } else {
                setTenantIdState(id)
            }

            setIsAdminBypassState(bypass)
            setIsLoading(false)
        }
        loadSession()
    }, [userRole, userBuilderId, isSuperAdmin])

    const handleSetTenant = async (id: string) => {
        // Only allow switching if Super Admin
        if (!isSuperAdmin) return

        await setTenant(id)
        setTenantIdState(id)
    }

    const handleSetAdminBypass = async (enabled: boolean) => {
        if (!isSuperAdmin) return

        await setAdminBypass(enabled)
        setIsAdminBypassState(enabled)
    }

    return (
        <TenantContext.Provider value={{
            tenantId,
            isSuperAdmin,
            isAdminBypass,
            userRole,
            setTenant: handleSetTenant,
            setAdminBypass: handleSetAdminBypass,
            isLoading
        }}>
            {children}
        </TenantContext.Provider>
    )
}

export function useTenant() {
    const context = React.useContext(TenantContext)
    if (context === undefined) {
        throw new Error("useTenant must be used within a TenantProvider")
    }
    return context
}
