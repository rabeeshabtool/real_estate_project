"use client"

import * as React from "react"
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Building2,
    FileText,
    Layout,
    Store,
    Lock,
    Clock,
    CheckCircle2,
    Tag,
    Loader2
} from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { DashboardHeader } from "@/components/dashboard-header"
import { cn } from "@/lib/utils"

import { getInventory } from "./actions"

const statusConfig: any = {
    AVAILABLE: { label: "Available", icon: CheckCircle2, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
    BOOKED: { label: "Booked", icon: Tag, color: "text-primary bg-primary/10 border-primary/20" },
    ON_HOLD: { label: "On Hold", icon: Clock, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
    SOLD: { label: "Sold", icon: Lock, color: "text-rose-500 bg-rose-500/10 border-rose-500/20" },
}

const typeConfig: any = {
    PLOT: { icon: Layout, label: "Plot" },
    FILE: { icon: FileText, label: "File" },
    FLAT: { icon: Building2, label: "Flat" },
    COMMERCIAL: { icon: Store, label: "Commercial" },
    VILLA: { icon: Layout, label: "Villa" },
    OFFICE: { icon: Store, label: "Office" },
    SHOWROOM: { icon: Store, label: "Showroom" },
    SHOP: { icon: Store, label: "Shop" },
}

export default function InventoryPage() {
    const [inventory, setInventory] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadInventory() {
            const data = await getInventory()
            setInventory(data)
            setIsLoading(false)
        }
        loadInventory()
    }, [])

    const formatSize = (unit: any) => {
        const attr = unit.attributes as any;
        if (!attr) return "N/A";

        if (unit.unitType === "PLOT") return `${attr.sizeSqYards || 0} Sq. Yards`;
        if (unit.unitType === "FLAT") return `${attr.bedrooms || 0} Bed, ${attr.floor || 'N/A'}`;
        if (unit.unitType === "COMMERCIAL") return `${attr.frontage || 0} Ft Front`;

        return `${attr.grossAreaSqft || 0} Sq. Ft`;
    }

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
                        <p className="text-muted-foreground mt-1">Manage and track all units across your projects.</p>
                    </div>
                    <Link href="/inventory/new">
                        <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                            <Plus className="h-4 w-4 mr-2" /> Add Single Unit
                        </Button>
                    </Link>
                </div>

                {/* Filters/Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 rounded-xl border border-border/50 backdrop-blur-sm">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search unit#, project..."
                                className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                            />
                        </div>
                        <Button variant="outline" size="sm" className="hidden border-border/50 lg:flex">
                            <Filter className="h-4 w-4 mr-2" /> Advanced Filters
                        </Button>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 cursor-pointer hover:bg-primary/20 transition-colors">All Units ({inventory.length})</Badge>
                        <Badge variant="outline" className="text-muted-foreground border-border/50 cursor-pointer hover:bg-muted transition-colors">Plots</Badge>
                        <Badge variant="outline" className="text-muted-foreground border-border/50 cursor-pointer hover:bg-muted transition-colors">Files</Badge>
                        <Badge variant="outline" className="text-muted-foreground border-border/50 cursor-pointer hover:bg-muted transition-colors">Flats</Badge>
                    </div>
                </div>

                {/* Inventory Table */}
                <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                                <TableHead className="w-[100px] font-bold uppercase tracking-wider text-xs px-6 py-4">Unit #</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Type</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Project & Block</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Dimensions/Size</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Base Price</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Status</TableHead>
                                <TableHead className="text-right font-bold uppercase tracking-wider text-xs px-6 py-4">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-10">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                        <p className="text-xs text-muted-foreground mt-2">Loading inventory...</p>
                                    </TableCell>
                                </TableRow>
                            ) : inventory.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-10">
                                        <p className="text-muted-foreground">No inventory records found.</p>
                                    </TableCell>
                                </TableRow>
                            ) : inventory.map((unit) => {
                                const status = statusConfig[unit.status] || statusConfig.AVAILABLE;
                                const type = typeConfig[unit.unitType] || { icon: Layout, label: unit.unitType };
                                const StatusIcon = status.icon
                                const TypeIcon = type.icon

                                return (
                                    <TableRow key={unit.id} className="hover:bg-muted/30 transition-colors border-border/50 group">
                                        <TableCell className="px-6 py-4 font-mono font-bold text-sm">{unit.unitIdFormatted}</TableCell>
                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-2">
                                                <TypeIcon className="h-4 w-4 text-primary" />
                                                <span className="text-xs font-semibold uppercase tracking-wide">{type.label}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-bold text-sm">{unit.project?.name || "N/A"}</span>
                                                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">{unit.block?.name || "General"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 text-sm font-medium">{formatSize(unit)}</TableCell>
                                        <TableCell className="py-4 font-mono font-bold text-sm">₨ {parseFloat(unit.price.toString()).toLocaleString()}</TableCell>
                                        <TableCell className="py-4">
                                            <div className={cn(
                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider",
                                                status.color
                                            )}>
                                                <StatusIcon className="h-3 w-3" />
                                                {status.label}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right px-6 py-4">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 text-muted-foreground group-hover:text-primary">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-56">
                                                    <DropdownMenuLabel>Unit Management</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="font-semibold text-primary" asChild>
                                                        <Link href={`/transactions/bookings/new?unitId=${unit.id}`}>
                                                            <Plus className="mr-2 h-4 w-4" /> Create Booking
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Clock className="mr-2 h-4 w-4" /> Place on Hold
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/inventory/assign-investor?unitId=${unit.id}`}>
                                                            <Lock className="mr-2 h-4 w-4" /> Investor Assign
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem>View History</DropdownMenuItem>
                                                    <DropdownMenuItem>Update Pricing</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            </main>
        </div>
    )
}
