"use client"

import * as React from "react"
import { Building2, ChevronDown, Check, Globe } from "lucide-react"
import { useTenant } from "@/components/tenant-provider"
import { getBuilders } from "@/app/admin/builders/actions"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

export function TenantSwitcher() {
    const { tenantId, setTenant, setAdminBypass, isSuperAdmin, isAdminBypass } = useTenant()
    const [builders, setBuilders] = React.useState<any[]>([])

    React.useEffect(() => {
        if (!isSuperAdmin) return
        // Only fetch list if we are in admin mode or need switcher
        async function fetchBuilders() {
            const data = await getBuilders()
            setBuilders(data)
        }
        fetchBuilders()
    }, [isSuperAdmin])

    if (!isSuperAdmin) return null

    const activeBuilder = builders.find(b => b.builderIdFormatted === tenantId)

    return (
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 px-3 border-border/50 bg-background/50 backdrop-blur-sm gap-2 rounded-xl">
                        <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-xs font-bold truncate max-w-[120px]">
                            {activeBuilder?.name || tenantId}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-2 rounded-2xl">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest px-2 py-1.5 opacity-50">
                        Switch Entity Instance
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="mx--2 opacity-10" />
                    {builders.map((builder) => (
                        <DropdownMenuItem
                            key={builder.id}
                            onClick={() => setTenant(builder.builderIdFormatted)}
                            className="flex items-center justify-between py-3 px-3 rounded-xl cursor-pointer"
                        >
                            <div className="flex flex-col">
                                <span className="font-bold text-sm">{builder.name}</span>
                                <span className="text-[10px] text-muted-foreground font-mono">{builder.builderIdFormatted}</span>
                            </div>
                            {tenantId === builder.builderIdFormatted && (
                                <Check className="h-4 w-4 text-primary" />
                            )}
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator className="mx--2 opacity-10" />
                    <DropdownMenuItem
                        onClick={() => setAdminBypass(!isAdminBypass)}
                        className="flex items-center gap-2 py-3 px-3 rounded-xl cursor-pointer text-indigo-500 font-bold"
                    >
                        <Globe className="h-4 w-4" />
                        <span className="text-sm">{isAdminBypass ? "Disable Admin Mode" : "Enable Admin Mode"}</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
