"use client"

import * as React from "react"
import {
    Plus,
    Building2,
    Users,
    Activity,
    Search,
    Filter,
    MoreVertical,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Loader2,
    ChevronRight,
    ExternalLink
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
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
import { AdminLayout } from "@/components/admin/admin-layout"
import { getBuilders } from "./actions"
import { CreateBuilderDialog } from "./create-dialog"

export default function BuildersManagement() {
    const [builders, setBuilders] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        async function loadData() {
            const data = await getBuilders()
            setBuilders(data)
            setIsLoading(false)
        }
        loadData()
    }, [])

    return (
        <AdminLayout>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-[0.2em] text-[10px]">
                            <Building2 className="h-3 w-3" /> Entity Control Center
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter text-white">System Entities</h1>
                        <p className="text-slate-500 font-medium">Provision and manage isolated builder environments.</p>
                    </div>

                    <CreateBuilderDialog />
                </div>

                {/* KPI Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-sm group hover:border-indigo-500/30 transition-all duration-500 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-indigo-500/10 transition-colors" />
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total Entities</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-white">{builders.length}</div>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border-none text-[9px] font-black uppercase">Active: {builders.filter(b => b.status === "ACTIVE").length}</Badge>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-sm group hover:border-purple-500/30 transition-all duration-500 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-purple-500/10 transition-colors" />
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Global Units</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-white">
                                {builders.reduce((acc, b) => acc + b._count.inventory, 0)}
                            </div>
                            <p className="text-[10px] text-slate-500 mt-2 font-bold flex items-center gap-1 uppercase">
                                <Activity className="h-3 w-3 text-purple-500" /> Platform-wide inventory
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-sm group hover:border-blue-500/30 transition-all duration-500 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-blue-500/10 transition-colors" />
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Projects</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-white">
                                {builders.reduce((acc, b) => acc + b._count.projects, 0)}
                            </div>
                            <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-tight">Across all builder instances</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.03] border-white/5 backdrop-blur-sm group hover:border-rose-500/30 transition-all duration-500 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-rose-500/10 transition-colors" />
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">System Warnings</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-white">0</div>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border-none text-[9px] font-black uppercase">Healthy</Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Table Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-md group">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <Input
                                placeholder="Search by name, ID or reg#..."
                                className="pl-10 bg-white/5 border-white/10 text-white rounded-xl focus:bg-white/10"
                            />
                        </div>
                        <Button variant="outline" className="border-white/10 bg-white/2 hover:bg-white/5 text-slate-300 rounded-xl px-6 flex items-center gap-2">
                            <Filter className="h-4 w-4" /> Advanced Filter
                        </Button>
                    </div>

                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-xl overflow-hidden shadow-2xl">
                        <Table>
                            <TableHeader className="bg-white/5">
                                <TableRow className="hover:bg-transparent border-white/5">
                                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 py-6 px-8">Entity Identifier</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 py-6">Entity Name / Reg</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 py-6">Status</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 py-6">Instance Load</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 py-6">Limit</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 py-6 text-right px-8">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-96 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
                                                <span className="text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">Accessing Core Databases...</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : builders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-64 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <AlertCircle className="h-10 w-10 text-slate-700" />
                                                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">No entities provisioned.</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : builders.map((builder) => (
                                    <TableRow key={builder.id} className="group hover:bg-indigo-500/[0.02] transition-colors border-white/5">
                                        <TableCell className="py-6 px-8 font-mono text-sm text-indigo-400 font-bold">{builder.builderIdFormatted}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="text-white font-bold text-sm tracking-tight">{builder.name}</span>
                                                <span className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">{builder.regNumber || "NO REGISTRATION"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={cn(
                                                "border-none text-[9px] font-black uppercase tracking-wider rounded-md h-5 px-2",
                                                builder.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                                            )}>
                                                {builder.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1.5 max-w-[120px]">
                                                <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
                                                    <span>Projects</span>
                                                    <span className="text-indigo-400">{builder._count.projects}</span>
                                                </div>
                                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                                    <div className="h-full bg-indigo-500" style={{ width: `${(builder._count.projects / builder.projectLimit) * 100}%` }} />
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm font-bold text-slate-300">{builder.projectLimit} <span className="text-[10px] text-slate-600 uppercase">PRJ</span></span>
                                        </TableCell>
                                        <TableCell className="text-right px-8">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg group-hover:bg-white/10">
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-white/10 text-white">
                                                        <DropdownMenuLabel>Entity Operations</DropdownMenuLabel>
                                                        <DropdownMenuSeparator className="bg-white/5" />
                                                        <DropdownMenuItem className="hover:bg-white/5">View Full Dashboard</DropdownMenuItem>
                                                        <DropdownMenuItem className="hover:bg-white/5">Security Audit</DropdownMenuItem>
                                                        <DropdownMenuItem className="hover:bg-white/5 text-indigo-400 font-bold">Manage Sub-Users</DropdownMenuItem>
                                                        <DropdownMenuSeparator className="bg-white/5" />
                                                        <DropdownMenuItem className="text-rose-400 hover:bg-rose-500/10">Suspend Entity</DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ")
}
