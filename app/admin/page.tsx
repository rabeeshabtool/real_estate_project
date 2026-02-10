"use client"

import * as React from "react"
import {
    Activity,
    Users,
    Building2,
    Globe,
    Shield,
    Terminal,
    Cpu,
    Zap,
    Loader2,
    TrendingUp,
    BarChart3
} from "lucide-react"

import { AdminLayout } from "@/components/admin/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getGlobalMetrics } from "./builders/actions"

export default function AdminDashboard() {
    const [metrics, setMetrics] = React.useState<any>(null)
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadData() {
            const data = await getGlobalMetrics()
            setMetrics(data)
            setIsLoading(false)
        }
        loadData()
    }, [])

    if (isLoading) {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] space-y-4">
                    <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
                    <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs animate-pulse">Synchronizing Global Node...</p>
                </div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout>
            <div className="p-8 space-y-8">
                {/* System Header */}
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-[0.2em] text-[10px]">
                            <Terminal className="h-3 w-3" /> System Status: Operational
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter text-white">Platform Overview</h1>
                        <p className="text-slate-500 font-medium">Global cross-tenant analytics and resource monitoring.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col text-right">
                            <span className="text-[10px] text-slate-500 uppercase font-black">Core Latency</span>
                            <span className="text-sm font-mono font-bold text-emerald-400">12ms</span>
                        </div>
                        <div className="h-12 w-px bg-white/5" />
                        <Zap className="h-6 w-6 text-indigo-500 animate-pulse" />
                    </div>
                </div>

                {/* Global Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-indigo-500/20 transition-colors" />
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                <Globe className="h-3 w-3 text-indigo-500" /> Total Tenants
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-black text-white">{metrics?.totalBuilders}</div>
                            <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase">Provisioned Builder Instances</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-xl relative overflow-hidden group text-emerald-400">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Global Recovery</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-black text-white">₨ {(metrics?.totalRecovered / 1000000).toFixed(1)}M</div>
                            <p className="text-[10px] text-emerald-500 mt-2 font-black flex items-center gap-1 uppercase">
                                <TrendingUp className="h-3 w-3" /> Combined Collections
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-xl relative overflow-hidden group">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Platform Inventory</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-black text-white">{metrics?.totalUnits}</div>
                            <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase">Total Units Under Mgmt</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-xl relative overflow-hidden group">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Security Nodes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-black text-white">ACTIVE</div>
                            <p className="text-[10px] text-emerald-500 mt-2 font-black uppercase">Data Isolation: Enforced</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Second Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 bg-white/[0.03] border-white/5 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="h-5 w-5 text-indigo-500" />
                                Platform Growth Analytics
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center">
                            <div className="text-center space-y-2">
                                <Activity className="h-12 w-12 text-slate-800 mx-auto" />
                                <p className="text-slate-600 font-black uppercase tracking-widest text-xs">Visualizing Global Matrix...</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-xl overflow-hidden">
                        <CardHeader className="bg-white/2 border-b border-white/5">
                            <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-tight">
                                <Cpu className="h-4 w-4 text-indigo-500" /> System Resources
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                                    <span>Database I/O</span>
                                    <span className="text-indigo-400">62%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-500" style={{ width: "62%" }} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                                    <span>Memory Usage</span>
                                    <span className="text-purple-400">28%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-purple-500" style={{ width: "28%" }} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                                    <span>Edge Cache Hit Rate</span>
                                    <span className="text-emerald-400">99.2%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500" style={{ width: "99.2%" }} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    )
}
