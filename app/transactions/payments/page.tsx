"use client"

import * as React from "react"
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Calendar,
    CreditCard,
    ArrowUpRight,
    Loader2,
    Hash,
    User,
    Building2,
    CheckCircle2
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
import { getPayments } from "./actions"

export default function PaymentsPage() {
    const [payments, setPayments] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadPayments() {
            const data = await getPayments()
            setPayments(data)
            setIsLoading(false)
        }
        loadPayments()
    }, [])

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Payment History</h1>
                        <p className="text-muted-foreground mt-1">Track installments and financial transactions for all units.</p>
                    </div>
                    <Link href="/transactions/payments/new">
                        <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                            <Plus className="h-4 w-4 mr-2" /> Record Payment
                        </Button>
                    </Link>
                </div>

                {/* KPI Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-card/50 border border-border/50 p-6 rounded-2xl backdrop-blur-sm">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <CreditCard className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Total Recovered</p>
                                <p className="text-2xl font-bold">₨ {payments.reduce((acc, p) => acc + parseFloat(p.amount.toString()), 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-card/50 border border-border/50 p-6 rounded-2xl backdrop-blur-sm">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <Calendar className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Monthly Collection</p>
                                <p className="text-2xl font-bold">₨ {payments.filter(p => new Date(p.paymentDate).getMonth() === new Date().getMonth()).reduce((acc, p) => acc + parseFloat(p.amount.toString()), 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-card/50 border border-border/50 p-6 rounded-2xl backdrop-blur-sm">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <ArrowUpRight className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Total Transactions</p>
                                <p className="text-2xl font-bold">{payments.length}</p>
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
                                placeholder="Search receipt, customer, unit..."
                                className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                            />
                        </div>
                        <Button variant="outline" size="sm" className="hidden border-border/50 lg:flex">
                            <Filter className="h-4 w-4 mr-2" /> Filters
                        </Button>
                    </div>
                </div>

                {/* Payments Table */}
                <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                                <TableHead className="font-bold uppercase tracking-wider text-xs px-6 py-4">Receipt #</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Customer & Unit</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Mode</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Date</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4 text-right">Amount</TableHead>
                                <TableHead className="text-right font-bold uppercase tracking-wider text-xs px-6 py-4">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                        <p className="text-xs text-muted-foreground mt-2">Loading transactions...</p>
                                    </TableCell>
                                </TableRow>
                            ) : payments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10">
                                        <p className="text-muted-foreground">No payment records found.</p>
                                    </TableCell>
                                </TableRow>
                            ) : payments.map((payment) => (
                                <TableRow key={payment.id} className="hover:bg-muted/30 transition-colors border-border/50 group">
                                    <TableCell className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <Hash className="h-3.5 w-3.5" />
                                            </div>
                                            <span className="font-mono font-bold text-sm tracking-tight">{payment.receiptNo || "N/A"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-sm text-foreground flex items-center gap-1.5">
                                                <User className="h-3 w-3 text-muted-foreground" />
                                                {payment.booking?.customerName}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-bold uppercase flex items-center gap-1.5">
                                                <Building2 className="h-3 w-3" />
                                                {payment.booking?.unit?.unitIdFormatted} • {payment.booking?.unit?.project?.name}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-border/50">
                                            {payment.paymentMode}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {new Date(payment.paymentDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 text-right">
                                        <span className="font-mono font-bold text-primary text-sm whitespace-nowrap">
                                            ₨ {parseFloat(payment.amount.toString()).toLocaleString()}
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
                                                <DropdownMenuItem>View Receipt</DropdownMenuItem>
                                                <DropdownMenuItem>Print Voucher</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive">Reverse Transaction</DropdownMenuItem>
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
