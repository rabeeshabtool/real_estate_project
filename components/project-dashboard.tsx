"use client"

import { Plus, Search, Home, MapPin, Calendar, LayoutGrid, List as ListIcon, MoreVertical } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface ProjectDashboardProps {
    initialProjects: any[]
}

export function ProjectDashboard({ initialProjects }: ProjectDashboardProps) {
    const [searchQuery, setSearchQuery] = useState("")

    const filteredProjects = initialProjects.filter(project =>
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.builder.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
                    <p className="text-muted-foreground mt-1">Monitor development progress and inventory sales across all projects.</p>
                </div>
                <Link href="/projects/new">
                    <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                        <Plus className="h-4 w-4 mr-2" /> Create New Project
                    </Button>
                </Link>
            </div>

            {/* Filters & View Toggles */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 rounded-xl border border-border/50 backdrop-blur-sm">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search projects by name or builder..."
                        className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-9 w-9 border-primary/20 bg-primary/5 text-primary">
                        <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                        <ListIcon className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Project Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.length > 0 ? (
                    filteredProjects.map((project) => (
                        <Card key={project.id} className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                            <div className="relative h-48 overflow-hidden bg-muted/20">
                                <img
                                    src={project.image || `https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=400`}
                                    alt={project.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-3 left-3 flex flex-col gap-2">
                                    <Badge className="bg-black/60 backdrop-blur-md text-white border-white/20">
                                        {project.projectIdFormatted}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className={
                                            project.launchStatus === "LAUNCHED"
                                                ? "bg-emerald-500 text-white border-none shadow-lg shadow-emerald-500/20"
                                                : "bg-amber-500 text-white border-none shadow-lg shadow-amber-500/20"
                                        }
                                    >
                                        {project.launchStatus}
                                    </Badge>
                                </div>
                                <Button variant="ghost" size="icon" className="absolute top-3 right-3 bg-black/40 text-white hover:bg-black/60 backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </div>

                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="text-xl font-bold">{project.name}</CardTitle>
                                        <p className="text-sm text-primary font-medium mt-0.5">{project.builder.name}</p>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4 pt-2">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                                        <span>Construction Progress</span>
                                        <span>{project.progress || 0}%</span>
                                    </div>
                                    <Progress value={project.progress || 0} className="h-1.5" />
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <div className="space-y-1">
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Location</p>
                                        <div className="flex items-center gap-1.5 text-xs font-medium">
                                            <MapPin className="h-3 w-3 text-primary" />
                                            <span className="truncate">{project.area}, {project.city}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Category</p>
                                        <div className="flex items-center gap-1.5 text-xs font-medium">
                                            <Home className="h-3 w-3 text-primary" />
                                            <span className="truncate">{project.type.replace('_', ' ')}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>

                            <CardFooter className="border-t border-border/50 bg-muted/20 px-6 py-4 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-xs text-muted-foreground">Inventory Units</span>
                                    <span className="text-sm font-bold text-foreground">
                                        {project._count?.inventory || 0}
                                        <span className="text-[10px] text-muted-foreground font-normal ml-1">Units Total</span>
                                    </span>
                                </div>
                                <Link href={`/projects/${project.id}`}>
                                    <Button variant="outline" size="sm" className="h-8 border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all">
                                        View Detail
                                    </Button>
                                </Link>
                            </CardFooter>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 bg-card/30 rounded-2xl border border-dashed border-border/50">
                        <LayoutGrid className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <h3 className="text-lg font-semibold text-muted-foreground">No projects found</h3>
                        <p className="text-sm text-muted-foreground/60 mb-6">Launch your first project to get started.</p>
                        <Link href="/projects/new">
                            <Button variant="outline">Initialize Project</Button>
                        </Link>
                    </div>
                )}
            </div>
        </main>
    )
}
