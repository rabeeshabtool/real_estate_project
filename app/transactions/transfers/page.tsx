"use client"

import * as React from "react"
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Calendar,
    ArrowRightLeft,
    Loader2,
    Hash,
    User,
    Building2,
    FileText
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
import { getTransfers } from "./actions"

export default function TransfersPage() {
    const [transfers, setTransfers] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadTransfers() {
            const data = await getTransfers()
            setTransfers(data)
            setIsLoading(false)
        }
        loadTransfers()
    }, [])

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Property Transfers</h1>
                        <p className="text-muted-foreground mt-1">Manage and track unit ownership changes between customers.</p>
                    </div>
                    <Link href="/transactions/transfers/new">
                        <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">
                            <Plus className="h-4 w-4 mr-2" /> Record Transfer
                        </Button>
                    </Link>
                </div>

                {/* KPI Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-card/50 border border-border/50 p-6 rounded-2xl backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <ArrowRightLeft className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Total Transfers</p>
                                <p className="text-2xl font-bold">{transfers.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-card/50 border border-border/50 p-6 rounded-2xl backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <FileText className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Total Fees Collected</p>
                                <p className="text-2xl font-bold">₨ {transfers.reduce((acc, t) => acc + (t.transferFee ? parseFloat(t.transferFee.toString()) : 0), 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters/Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 rounded-xl border border-border/50 backdrop-blur-sm">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by customer, unit code..."
                                className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                            />
                        </div>
                        <Button variant="outline" size="sm" className="hidden border-border/50 lg:flex">
                            <Filter className="h-4 w-4 mr-2" /> Filters
                        </Button>
                    </div>
                </div>

                {/* Transfers Table */}
                <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                                <TableHead className="font-bold uppercase tracking-wider text-[10px] px-6 py-4">Transfer Details</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-[10px] py-4">Unit Information</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-[10px] py-4">From Customer</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-[10px] py-4">To Customer</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-[10px] py-4 text-right">Fee</TableHead>
                                <TableHead className="text-right font-bold uppercase tracking-wider text-[10px] px-6 py-4">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                                        <p className="text-sm text-muted-foreground mt-2">Loading transfer logs...</p>
                                    </TableCell>
                                </TableRow>
                            ) : transfers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-12">
                                        <div className="flex flex-col items-center gap-2 opacity-50">
                                            <ArrowRightLeft className="h-10 w-10 text-muted-foreground" />
                                            <p className="text-muted-foreground font-medium">No property transfer records found.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : transfers.map((transfer) => (
                                <TableRow key={transfer.id} className="hover:bg-muted/30 transition-colors border-border/50 group">
                                    <TableCell className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                                {new Date(transfer.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                            </div>
                                            <Badge variant="outline" className="w-fit text-[9px] font-bold uppercase tracking-tighter border-primary/20 bg-primary/5 text-primary">
                                                LOG-ID: {transfer.id.slice(0, 8)}
                                            </Badge>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-sm text-foreground flex items-center gap-1.5">
                                                <Building2 className="h-3.5 w-3.5 text-primary" />
                                                {transfer.unit?.unitIdFormatted}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-bold uppercase">
                                                {transfer.unit?.project?.name} • {transfer.unit?.block?.name || "General"}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm flex items-center gap-1.5">
                                                <User className="h-3.5 w-3.5 text-rose-500" />
                                                {transfer.fromCustomer}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-mono">{transfer.fromCnic || "CNIC N/A"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm flex items-center gap-1.5 text-emerald-600">
                                                <User className="h-3.5 w-3.5" />
                                                {transfer.toCustomer}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-mono">{transfer.toCnic || "CNIC N/A"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 text-right">
                                        <span className="font-mono font-bold text-foreground text-sm">
                                            ₨ {transfer.transferFee ? parseFloat(transfer.transferFee.toString()).toLocaleString() : "0"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right px-6 py-4">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 text-muted-foreground group-hover:text-primary">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48">
                                                <DropdownMenuLabel>Options</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem>View Certificate</DropdownMenuItem>
                                                <DropdownMenuItem>Print Transfer Letter</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive">Delete Log</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </main>
        </div>
    )
}
