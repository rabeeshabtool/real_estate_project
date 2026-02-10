import { getBookingLedger } from "../../ledger-actions"
import { DashboardHeader } from "@/components/dashboard-header"
import { Building2, User, CreditCard, ArrowLeft, MoreHorizontal, Download, Plus, TrendingUp, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { UnitLedger } from "@/components/transactions/unit-ledger"
import { InstallmentSchedule } from "@/components/transactions/installment-schedule"
import Link from "next/link"

export default async function BookingLedgerPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const data = await getBookingLedger(id) as any

    if (!data) {
        return <div className="p-10 text-center">Booking not found.</div>
    }

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground lowercase">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-[1600px] mx-auto w-full space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/50">
                    <div className="space-y-4">
                        <Link href="/transactions/bookings" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5 normal-case">
                            <ArrowLeft className="h-3.5 w-3.5" /> back to bookings
                        </Link>
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-2xl bg-indigo-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                                <CreditCard className="h-8 w-8" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black tracking-tight normal-case">Customer Ledger</h1>
                                <div className="flex items-center gap-3 mt-1 text-muted-foreground font-medium normal-case">
                                    <span className="flex items-center gap-1">
                                        <User className="h-4 w-4" /> {data.customerName}
                                    </span>
                                    <span className="h-1.5 w-1.5 rounded-full bg-border" />
                                    <span className="flex items-center gap-1">
                                        <Building2 className="h-4 w-4" /> {data.unit.unitIdFormatted}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" className="h-11 px-5 border-border/50 normal-case">
                            <Download className="h-4 w-4 mr-2" /> export statement
                        </Button>
                        <Button className="h-11 px-6 bg-primary font-bold normal-case">
                            <Plus className="h-4 w-4 mr-2" /> record payment
                        </Button>
                    </div>
                </div>

                {/* Financial Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Unit Price</p>
                        <p className="text-3xl font-black text-foreground">₨ {data.summary.totalAmount.toLocaleString()}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Total Recovered</p>
                            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                        </div>
                        <p className="text-3xl font-black text-emerald-600">₨ {data.summary.totalPaid.toLocaleString()}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-primary/20 bg-primary/5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">Outstanding Balance</p>
                        <p className="text-3xl font-black text-primary">₨ {data.summary.balance.toLocaleString()}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-amber-600">Overdue Amount</p>
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        </div>
                        <p className="text-3xl font-black text-amber-600">₨ 0</p>
                    </div>
                </div>

                {/* Main Ledger Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <UnitLedger payments={data.payments} />
                    </div>
                    <div className="space-y-8">
                        <InstallmentSchedule installments={data.installments} />

                        {/* Unit Context Card */}
                        <div className="p-6 rounded-3xl bg-indigo-500 text-white shadow-2xl shadow-indigo-500/30 overflow-hidden relative group">
                            <div className="relative z-10">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-4">Target Property</p>
                                <h3 className="text-2xl font-black normal-case mb-1">{data.unit.unitIdFormatted}</h3>
                                <p className="text-sm opacity-80 normal-case">{data.unit.project.name} • {data.unit.block?.name || "premium sector"}</p>

                                <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest opacity-60">area</p>
                                        <p className="text-xs font-bold">{(data.unit.attributes as any)?.sizeSqYards || 0} sq yards</p>
                                    </div>
                                    <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest opacity-60">status</p>
                                        <p className="text-xs font-bold uppercase">{data.unit.status}</p>
                                    </div>
                                </div>
                            </div>
                            <Building2 className="absolute -bottom-6 -right-6 h-32 w-32 opacity-10 group-hover:scale-110 transition-transform duration-700" />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
