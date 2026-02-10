"use client"

import { Plus, Search, Filter, MoreHorizontal, Building2, ExternalLink } from "lucide-react"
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

// Mock data reflecting the database schema
const builders = [
    {
        id: "1",
        code: "KB-BLD-001",
        name: "Kings Developers",
        type: "Company",
        contact: "Owais Sulman",
        phone: "+92 321 0000000",
        city: "Karachi",
        projects: 5,
        status: "active",
    },
    {
        id: "2",
        code: "KB-BLD-002",
        name: "Standard Builders",
        type: "Partnership",
        contact: "Ahmed Ali",
        phone: "+92 300 1122334",
        city: "Karachi",
        projects: 2,
        status: "active",
    },
    {
        id: "3",
        code: "KB-BLD-003",
        name: "Sky High Group",
        type: "Company",
        contact: "Zeeshan Khan",
        phone: "+92 333 9876543",
        city: "Karachi",
        projects: 0,
        status: "suspended",
    },
]

export default function BuildersPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Builders</h1>
                        <p className="text-muted-foreground mt-1">Manage real estate development partners and their system access.</p>
                    </div>
                    <Link href="/builders/new">
                        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 transition-all">
                            <Plus className="h-4 w-4 mr-2" /> Add New Builder
                        </Button>
                    </Link>
                </div>

                {/* Filters and Actions */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 rounded-xl border border-border/50 backdrop-blur-sm shadow-sm">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search builders by name or code..."
                            className="pl-10 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
                        />
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Button variant="outline" size="sm" className="border-border/50">
                            <Filter className="h-4 w-4 mr-2" /> Filter
                        </Button>
                        <Button variant="outline" size="sm" className="border-border/50">
                            Export CSV
                        </Button>
                    </div>
                </div>

                {/* Builders Table */}
                <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                                <TableHead className="w-[120px] font-bold uppercase tracking-wider text-xs">Code</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs">Builder Name</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs">Type</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs text-center">Projects</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs">Primary Contact</TableHead>
                                <TableHead className="font-bold uppercase tracking-wider text-xs">Status</TableHead>
                                <TableHead className="text-right font-bold uppercase tracking-wider text-xs">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {builders.map((builder) => (
                                <TableRow key={builder.id} className="hover:bg-muted/30 transition-colors border-border/50 group">
                                    <TableCell className="font-mono text-xs font-semibold">{builder.code}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                                                <Building2 className="h-4 w-4" />
                                            </div>
                                            <span className="font-bold">{builder.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{builder.type}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/20">
                                            {builder.projects}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{builder.contact}</span>
                                            <span className="text-xs text-muted-foreground">{builder.phone}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            className={
                                                builder.status === "active"
                                                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                                    : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                            }
                                            variant="outline"
                                        >
                                            {builder.status.charAt(0).toUpperCase() + builder.status.slice(1)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="hover:bg-primary/10 text-muted-foreground group-hover:text-primary transition-colors">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <Link href="/">
                                                    <DropdownMenuItem className="cursor-pointer">
                                                        <ExternalLink className="mr-2 h-4 w-4" /> View Dashboard
                                                    </DropdownMenuItem>
                                                </Link>
                                                <DropdownMenuItem>Edit Profile</DropdownMenuItem>
                                                <DropdownMenuItem>Manage Projects</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                                    Suspend Access
                                                </DropdownMenuItem>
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
