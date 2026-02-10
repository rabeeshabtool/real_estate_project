import { getProjectDetail } from "./actions"
import { DashboardHeader } from "@/components/dashboard-header"
import { Building2, MapPin, Calendar, Info, LayoutGrid, Box, TrendingUp, ArrowLeft, Layers } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { format } from "date-fns"
import { PhaseManagement } from "@/components/projects/phase-management"

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const project = await getProjectDetail(id)

    if (!project) {
        return (
            <div className="flex flex-col min-h-screen items-center justify-center">
                <h1 className="text-2xl font-bold">Project not found</h1>
                <Link href="/projects" className="mt-4 text-primary font-medium flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" /> Back to Projects
                </Link>
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-[1600px] mx-auto w-full space-y-8">
                {/* Hero / Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/50">
                    <div className="space-y-4">
                        <Link href="/projects" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
                            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
                        </Link>
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-xl shadow-primary/20">
                                <Building2 className="h-8 w-8" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black tracking-tight">{project.name}</h1>
                                <div className="flex items-center gap-3 mt-1 text-muted-foreground font-medium">
                                    <span className="flex items-center gap-1">
                                        <MapPin className="h-4 w-4" /> {project.area}, {project.city}
                                    </span>
                                    <span className="h-1.5 w-1.5 rounded-full bg-border" />
                                    <span className="text-primary font-bold uppercase tracking-wider text-[10px]">
                                        {project.builder.name}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Badge className="h-10 px-4 text-sm bg-emerald-500 text-white border-none shadow-lg shadow-emerald-500/20">
                            {project.launchStatus}
                        </Badge>
                        <Badge variant="outline" className="h-10 px-4 text-sm border-primary/20 bg-primary/5 text-primary">
                            {project.type.replace('_', ' ')}
                        </Badge>
                    </div>
                </div>

                {/* Dashboard Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Details & Structure */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Card className="bg-primary/5 border-primary/10 shadow-sm">
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <Box className="h-5 w-5 text-primary" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Units</span>
                                    </div>
                                    <p className="text-3xl font-black">{project._count?.inventory || 0}</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-indigo-500/5 border-indigo-500/10 shadow-sm">
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <Layers className="h-5 w-5 text-indigo-500" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Phases</span>
                                    </div>
                                    <p className="text-3xl font-black">{project.phases.length || 0}</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-amber-500/5 border-amber-500/10 shadow-sm">
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <TrendingUp className="h-5 w-5 text-amber-500" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sales Velocity</span>
                                    </div>
                                    <p className="text-3xl font-black">Stable</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Structural Management */}
                        <PhaseManagement projectId={project.id} phases={project.phases} />
                    </div>

                    {/* Right Column: Project Meta & Compliance */}
                    <div className="space-y-8">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-base font-bold flex items-center gap-2">
                                    <Info className="h-4 w-4 text-primary" />
                                    Deployment Signature
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between py-3 border-b border-border/50">
                                    <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Platform ID</span>
                                    <span className="text-xs font-mono font-bold bg-muted px-2 py-1 rounded">{project.projectIdFormatted}</span>
                                </div>
                                <div className="flex items-center justify-between py-3 border-b border-border/50">
                                    <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Initialized</span>
                                    <span className="text-xs font-bold">{format(new Date(project.createdAt), 'MMM dd, yyyy')}</span>
                                </div>
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">NOC Compliance</span>
                                    <Badge variant="secondary" className="text-[10px]">{project.nocStatus || "Standard"}</Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-base font-bold flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-primary" />
                                    Project Description
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm leading-relaxed text-muted-foreground italic">
                                    {project.description || "No technical description provided for this venture."}
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    )
}
