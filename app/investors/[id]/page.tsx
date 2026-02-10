import { getInvestorDetail } from "../actions"
import { DashboardHeader } from "@/components/dashboard-header"
import { Building2, User, PieChart, ArrowLeft, MoreHorizontal, Download, Layout, Grid3X3, Briefcase } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default async function InvestorPortfolioPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const investor = await getInvestorDetail(id)

    if (!investor) {
        return <div className="p-10 text-center">Investor not found.</div>
    }

    const totalPortfolioValue = investor.assignedInventory.reduce((acc: number, unit: any) => acc + Number(unit.price), 0)

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground lowercase">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-[1600px] mx-auto w-full space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/50">
                    <div className="space-y-4">
                        <Link href="/investors" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5 normal-case">
                            <ArrowLeft className="h-3.5 w-3.5" /> back to investors
                        </Link>
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20">
                                <User className="h-8 w-8" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black tracking-tight normal-case">{investor.name}</h1>
                                <div className="flex items-center gap-3 mt-1 text-muted-foreground font-medium normal-case">
                                    <span className="flex items-center gap-1">
                                        <Briefcase className="h-4 w-4" /> Portfolio ID: {investor.investorIdFormatted}
                                    </span>
                                    <span className="h-1.5 w-1.5 rounded-full bg-border" />
                                    <span className="flex items-center gap-1">
                                        CNIC: {investor.cnic || "N/A"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" className="h-11 px-5 border-border/50 normal-case">
                            <Download className="h-4 w-4 mr-2" /> export portfolio
                        </Button>
                        <Button className="h-11 px-6 bg-primary font-bold normal-case">
                            update profile
                        </Button>
                    </div>
                </div>

                {/* Investment Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Capital Commitment</p>
                            <PieChart className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <p className="text-3xl font-black">₨ {parseFloat(investor.investmentAmount?.toString() || "0").toLocaleString()}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Portfolio Volume</p>
                            <Building2 className="h-3.5 w-3.5 text-indigo-500" />
                        </div>
                        <p className="text-3xl font-black">{investor.assignedInventory.length} Units</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Portfolio Value</p>
                            <Layout className="h-3.5 w-3.5 text-emerald-500" />
                        </div>
                        <p className="text-3xl font-black text-emerald-600">₨ {totalPortfolioValue.toLocaleString()}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Share Equity</p>
                            <PieChart className="h-3.5 w-3.5 text-amber-500" />
                        </div>
                        <p className="text-3xl font-black text-amber-600">{parseFloat(investor.sharePercentage?.toString() || "0")}%</p>
                    </div>
                </div>

                {/* Assigned Inventory Table */}
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-border/50 bg-muted/20">
                        <h3 className="font-bold text-sm normal-case flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-primary" />
                            Assigned Property Portfolio
                        </h3>
                    </div>
                    <Table>
                        <TableHeader className="bg-muted/10">
                            <TableRow className="border-border/50">
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest normal-case">Unit ID</TableHead>
                                <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest normal-case">Project & Block</TableHead>
                                <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest normal-case">Type</TableHead>
                                <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest normal-case">Area</TableHead>
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-right normal-case">Market Value (₨)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {investor.assignedInventory.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-20 text-center normal-case text-muted-foreground italic">
                                        No properties currently assigned to this investor.
                                    </TableCell>
                                </TableRow>
                            ) : investor.assignedInventory.map((unit: any) => (
                                <TableRow key={unit.id} className="hover:bg-muted/30 transition-colors border-border/50">
                                    <TableCell className="px-6 py-5 font-mono font-bold text-sm text-primary">{unit.unitIdFormatted}</TableCell>
                                    <TableCell className="py-5">
                                        <div className="flex flex-col normal-case">
                                            <span className="font-bold">{unit.project.name}</span>
                                            <span className="text-[10px] text-muted-foreground font-black uppercase">{unit.block?.name || "premium sector"}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-5">
                                        <Badge variant="outline" className="text-[10px] font-black uppercase border-primary/20 bg-primary/5 text-primary">
                                            {unit.unitType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="py-5 text-xs font-bold normal-case">
                                        {(unit.attributes as any)?.sizeSqYards || (unit.attributes as any)?.grossAreaSqft || 0} units
                                    </TableCell>
                                    <TableCell className="px-6 py-5 text-right font-black text-sm">
                                        {parseFloat(unit.price.toString()).toLocaleString()}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </main>
        </div>
    )
}
