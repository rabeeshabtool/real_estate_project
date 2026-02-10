"use client"

import * as React from "react"
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Calendar,
    User,
    CreditCard,
    CheckCircle2,
    Clock,
    Hash,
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
import { getBookings } from "./actions"

export default function BookingsPage() {
    const [bookings, setBookings] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadBookings() {
            const data = await getBookings()
            setBookings(data)
            setIsLoading(false)
        }
        loadBookings()
    }, [])

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Booking Transactions</h1>
                        <p className="text-muted-foreground mt-1">Manage and track all unit reservations and customer details.</p>
                    </div>
                    <Link href="/transactions/bookings/new">
                        <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                            <Plus className="h-4 w-4 mr-2" /> New Booking
                        </Button>
                    </Link>
                </div>

                {/* Filters/Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 rounded-xl border border-border/50 backdrop-blur-sm">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search customer, receipt, unit..."
                                className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                            />
                        </div>
                        <Button variant="outline" size="sm" className="hidden border-border/50 lg:flex">
                            <Filter className="h-4 w-4 mr-2" /> Filters
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Total: {bookings.length}</Badge>
                    </div>
                </div>

                {/* Bookings Table */}
                <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                                <TableHead className="font-bold uppercase tracking-wider text-xs px-6 py-4">Customer</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Unit Details</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Payment Info</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Booking Date</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs py-4">Status</TableHead>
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
                            ) : bookings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10">
                                        <p className="text-muted-foreground">No booking records found.</p>
                                    </TableCell>
                                </TableRow>
                            ) : bookings.map((booking) => (
                                <TableRow key={booking.id} className="hover:bg-muted/30 transition-colors border-border/50 group">
                                    <TableCell className="px-6 py-4">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-sm flex items-center gap-2">
                                                <User className="h-3.5 w-3.5 text-primary" />
                                                {booking.customerName}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-mono">{booking.customerCnic || "No CNIC"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-bold text-sm">{booking.unit?.unitIdFormatted}</span>
                                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                                                {booking.unit?.project?.name} • {booking.unit?.block?.name || "General"}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-mono font-bold text-primary text-sm">₨ {parseFloat(booking.amountReceived.toString()).toLocaleString()}</span>
                                            <span className="text-[10px] text-muted-foreground uppercase flex items-center gap-1">
                                                <CreditCard className="h-3 w-3" /> {booking.paymentMode} {booking.receiptNo && `(${booking.receiptNo})`}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-1.5 text-xs font-medium">
                                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                            {new Date(booking.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        {booking.holdExpiresAt ? (
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 border-amber-500/20">
                                                <Clock className="h-3 w-3" /> ON HOLD
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 border-primary/20">
                                                <CheckCircle2 className="h-3 w-3" /> BOOKED
                                            </div>
                                        )}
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
                                                    <Link href={`/transactions/bookings/${booking.id}/ledger`}>
                                                        View Ledger
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>Print Receipt</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive">Cancel Booking</DropdownMenuItem>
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
