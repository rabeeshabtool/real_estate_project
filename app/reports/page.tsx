"use client"

import * as React from "react"
import {
    BarChart3,
    TrendingUp,
    PieChart,
    Building2,
    Loader2,
    FileText,
    ArrowUpRight,
    Users,
    Package,
    Lock as LockIcon
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { getRecoveryReport, getInventoryStats, getOverallMetrics } from "./actions"

export default function ReportsPage() {
    const [recoveryData, setRecoveryData] = React.useState<any[]>([])
    const [inventoryData, setInventoryData] = React.useState<any[]>([])
    const [metrics, setMetrics] = React.useState<any>(null)
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadData() {
            const [recovery, inventory, overall] = await Promise.all([
                getRecoveryReport(),
                getInventoryStats(),
                getOverallMetrics()
            ])
            setRecoveryData(recovery)
            setInventoryData(inventory)
            setMetrics(overall)
            setIsLoading(false)
        }
        loadData()
    }, [])

    if (isLoading) {
        return (
            <div className="flex flex-col min-h-screen bg-background text-foreground">
                <DashboardHeader />
                <main className="flex-1 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-muted-foreground animate-pulse">Generating analytical reports...</p>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
                        <p className="text-muted-foreground mt-1">Deep insights into collections, inventory health, and project performance.</p>
                    </div>
                </div>

                {/* Overall Metrics Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total Recovered</CardTitle>
                            <TrendingUp className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">₨ {parseFloat(metrics?.totalRecovered || 0).toLocaleString()}</div>
                            <p className="text-[10px] text-muted-foreground mt-1">Aggregate of all recorded payments</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total Units</CardTitle>
                            <Package className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{metrics?.totalUnits}</div>
                            <p className="text-[10px] text-muted-foreground mt-1">Across all active projects</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Active Projects</CardTitle>
                            <Building2 className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{metrics?.totalProjects}</div>
                            <p className="text-[10px] text-muted-foreground mt-1">Development ventures</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Investor Locked</CardTitle>
                            <LockIcon className="h-4 w-4 text-rose-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{metrics?.totalInvestorUnits || 0}</div>
                            <p className="text-[10px] text-muted-foreground mt-1">Units assigned to partners</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                    {/* Recovery by Project */}
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="h-5 w-5 text-primary" />
                                Project Recovery Report
                            </CardTitle>
                            <CardDescription>Breakdown of collections per project.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {recoveryData.length === 0 ? (
                                    <p className="text-sm text-center text-muted-foreground py-10">No payment data available yet.</p>
                                ) : recoveryData.map((project, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="font-bold">{project.name}</span>
                                            <span className="font-mono text-primary font-bold">₨ {project.recovered.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary"
                                                style={{ width: `${Math.min((project.recovered / (metrics?.totalRecovered || 1)) * 100, 100)}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-[10px] text-muted-foreground font-bold">
                                            <span>{project.count} Transactions</span>
                                            <span>{((project.recovered / (metrics?.totalRecovered || 1)) * 100).toFixed(1)}% of Total</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Inventory Status Breakdown */}
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PieChart className="h-5 w-5 text-primary" />
                                Inventory Health
                            </CardTitle>
                            <CardDescription>Unit status distribution cross-project.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-8">
                                {inventoryData.length === 0 ? (
                                    <p className="text-sm text-center text-muted-foreground py-10">No inventory data available yet.</p>
                                ) : inventoryData.map((project, idx) => {
                                    const total = project.available + project.booked + project.onHold + project.sold
                                    return (
                                        <div key={idx} className="space-y-3 p-4 rounded-xl border border-border/50 bg-muted/20">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-sm font-bold">{project.name}</span>
                                                <Badge variant="secondary" className="text-[10px] uppercase">{total} Units</Badge>
                                            </div>
                                            <div className="flex h-3 w-full rounded-full overflow-hidden shadow-inner">
                                                <div
                                                    className="bg-emerald-500 hover:opacity-80 transition-opacity"
                                                    style={{ width: `${(project.sold / total) * 100}%` }}
                                                    title={`Sold: ${project.sold}`}
                                                />
                                                <div
                                                    className="bg-amber-500 hover:opacity-80 transition-opacity"
                                                    style={{ width: `${(project.booked / total) * 100}%` }}
                                                    title={`Booked: ${project.booked}`}
                                                />
                                                <div
                                                    className="bg-primary/40 hover:opacity-80 transition-opacity"
                                                    style={{ width: `${(project.onHold / total) * 100}%` }}
                                                    title={`On Hold: ${project.onHold}`}
                                                />
                                                <div
                                                    className="bg-muted hover:opacity-80 transition-opacity"
                                                    style={{ width: `${(project.available / total) * 100}%` }}
                                                    title={`Available: ${project.available}`}
                                                />
                                            </div>
                                            <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-tighter">
                                                <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-emerald-500" /> Sold: {project.sold}</div>
                                                <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-amber-500" /> Booked: {project.booked}</div>
                                                <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-primary/40" /> Hold: {project.onHold}</div>
                                                <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-muted" /> Avail: {project.available}</div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Links for Reports */}
                <div className="grid gap-6 md:grid-cols-3 pt-4 text-center">
                    <Button variant="outline" className="h-24 flex flex-col gap-2 rounded-2xl border-dashed hover:border-primary hover:bg-primary/5 group transition-all">
                        <FileText className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                        <span className="font-bold text-xs uppercase tracking-widest">Download Full Audit Log</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col gap-2 rounded-2xl border-dashed hover:border-primary hover:bg-primary/5 group transition-all">
                        <ArrowUpRight className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                        <span className="font-bold text-xs uppercase tracking-widest">Export Tax Summary</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col gap-2 rounded-2xl border-dashed hover:border-primary hover:bg-primary/5 group transition-all">
                        <PieChart className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                        <span className="font-bold text-xs uppercase tracking-widest">Yearly Performance</span>
                    </Button>
                </div>
            </main>
        </div>
    )
}
