"use client"

import * as React from "react"
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    User,
    CreditCard,
    PieChart,
    Building2,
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
import { getInvestors } from "./actions"

export default function InvestorsPage() {
    const [investors, setInvestors] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadInvestors() {
            const data = await getInvestors()
            setInvestors(data)
            setIsLoading(false)
        }
        loadInvestors()
    }, [])

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Investor Management</h1>
                        <p className="text-muted-foreground mt-1">Track and manage project investors and their portfolios.</p>
                    </div>
                    <Link href="/investors/new">
                        <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                            <Plus className="h-4 w-4 mr-2" /> Register Investor
                        </Button>
                    </Link>
                </div>

                {/* Filters/Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 rounded-xl border border-border/50 backdrop-blur-sm">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search name, ID, CNIC..."
                                className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                            />
                        </div>
                        <Button variant="outline" size="sm" className="hidden border-border/50 lg:flex">
                            <Filter className="h-4 w-4 mr-2" /> Filters
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Active Investors: {investors.length}</Badge>
                    </div>
                </div>

                {/* Investors Table */}
                <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                                <TableHead className="w-[120px] font-bold uppercase tracking-wider text-xs px-6 py-4">Investor ID</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Name & CNIC</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Investment</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Assigned Units</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Share %</TableHead>
                                <TableHead className="text-right font-bold uppercase tracking-wider text-xs px-6 py-4">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                        <p className="text-xs text-muted-foreground mt-2">Loading investors...</p>
                                    </TableCell>
                                </TableRow>
                            ) : investors.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10">
                                        <p className="text-muted-foreground">No investor records found.</p>
                                    </TableCell>
                                </TableRow>
                            ) : investors.map((investor) => (
                                <TableRow key={investor.id} className="hover:bg-muted/30 transition-colors border-border/50 group">
                                    <TableCell className="px-6 py-4 font-mono font-bold text-sm text-primary">{investor.investorIdFormatted}</TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-sm flex items-center gap-2">
                                                <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                {investor.name}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-mono">{investor.cnic || "No CNIC"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 font-mono font-bold text-sm">
                                        {investor.investmentAmount ? `₨ ${parseFloat(investor.investmentAmount.toString()).toLocaleString()}` : "₨ 0"}
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm font-medium">{investor._count.assignedInventory} Units</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-2">
                                            <PieChart className="h-4 w-4 text-primary" />
                                            <span className="text-sm font-bold">{investor.sharePercentage ? `${parseFloat(investor.sharePercentage.toString())}%` : "0%"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right px-6 py-4">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 text-muted-foreground group-hover:text-primary">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48">
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/investors/${investor.id}`}>
                                                        View Portfolio
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>Financial Statement</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem>Edit Profile</DropdownMenuItem>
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
