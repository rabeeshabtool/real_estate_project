"use client"

import * as React from "react"
import {
    Users,
    UserPlus,
    Shield,
    Mail,
    MoreVertical,
    Trash2,
    ShieldCheck,
    Loader2,
    Search,
    UserCircle,
    Building2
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
import { DashboardHeader } from "@/components/dashboard-header"
import { getStaff, createStaff, deleteStaff, updateStaffRole } from "./actions"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function StaffManagement() {
    const [staff, setStaff] = React.useState<any[]>([])
    const [isLoading, setIsLoading] = React.useState(true)
    const [isCreateOpen, setIsCreateOpen] = React.useState(false)
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [formData, setFormData] = React.useState({
        name: "",
        email: "",
        role: "STAFF"
    })

    const loadStaff = React.useCallback(async () => {
        setIsLoading(true)
        const data = await getStaff()
        setStaff(data)
        setIsLoading(false)
    }, [])

    React.useEffect(() => {
        loadStaff()
    }, [loadStaff])

    async function handleCreateStaff(e: React.FormEvent) {
        e.preventDefault()
        setIsSubmitting(true)
        const result = await createStaff(formData)
        if (result.success) {
            setIsCreateOpen(false)
            setFormData({ name: "", email: "", role: "STAFF" })
            loadStaff()
        } else {
            alert(result.error)
        }
        setIsSubmitting(false)
    }

    async function handleDeleteStaff(id: string) {
        if (confirm("Are you sure you want to remove this staff member?")) {
            const result = await deleteStaff(id)
            if (result.success) {
                loadStaff()
            }
        }
    }

    async function handleRoleUpdate(id: string, newRole: string) {
        const result = await updateStaffRole(id, newRole)
        if (result.success) {
            loadStaff()
        }
    }

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1200px] mx-auto w-full">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-primary font-bold uppercase tracking-widest text-[10px]">
                            <Shield className="h-3 w-3" /> Security & Access
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter">Staff Management</h1>
                        <p className="text-muted-foreground text-sm font-medium">Manage your team members and their application roles.</p>
                    </div>

                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="font-bold h-11 px-6 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                                <UserPlus className="h-4 w-4" /> Add Team Member
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <form onSubmit={handleCreateStaff}>
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-black tracking-tight">Invite Staff</DialogTitle>
                                    <DialogDescription className="font-medium">
                                        Add a new member to your builder instance.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Full Name</label>
                                        <Input
                                            placeholder="e.g. Ahmed Khan"
                                            required
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            className="h-11 rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Work Email</label>
                                        <Input
                                            type="email"
                                            placeholder="ahmed@kingsbuilders.com"
                                            required
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            className="h-11 rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Access Level</label>
                                        <Select
                                            value={formData.role}
                                            onValueChange={v => setFormData({ ...formData, role: v })}
                                        >
                                            <SelectTrigger className="h-11 rounded-xl">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="STAFF">Standard Staff</SelectItem>
                                                <SelectItem value="BUILDER_ADMIN">Builder Admin</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isSubmitting} className="w-full font-bold h-11 rounded-xl">
                                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Invite Member"}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-primary/[0.02] border-primary/10 transition-all hover:bg-primary/[0.04]">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active Staff</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black">{staff.length}</div>
                            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase">Total users in your entity</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-primary/[0.02] border-primary/10 transition-all hover:bg-primary/[0.04]">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Admin Roles</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black">{staff.filter(s => s.role === 'BUILDER_ADMIN').length}</div>
                            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase">Full management access</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-primary/[0.02] border-primary/10 transition-all hover:bg-primary/[0.04]">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Last Activity</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black">Just Now</div>
                            <p className="text-[10px] text-emerald-500 mt-1 font-black uppercase">System syncing active</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Staff Table */}
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input placeholder="Search staff by name or email..." className="pl-10 h-10 bg-muted/30 border-none rounded-xl" />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50 hover:bg-muted/50">
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest py-5 px-6">Staff Member</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Email Address</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Role</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Date Added</TableHead>
                                    <TableHead className="text-right px-6 text-[10px] font-black uppercase tracking-widest">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-64 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                                <span className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Retrieving secure records...</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : staff.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-64 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                <Users className="h-8 w-8 text-muted-foreground/30" />
                                                <span className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">No sub-users provisioned yet.</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : staff.map((member) => (
                                    <TableRow key={member.id} className="group hover:bg-muted/30 transition-colors border-border/50">
                                        <TableCell className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                                    <UserCircle className="h-6 w-6 text-primary" />
                                                </div>
                                                <span className="font-bold text-sm">{member.name || "Anonymous"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                                                <Mail className="h-3.5 w-3.5" /> {member.email}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className={cn(
                                                "border-none text-[9px] font-black uppercase tracking-widest h-5 px-2",
                                                member.role === 'BUILDER_ADMIN' ? "bg-indigo-500/10 text-indigo-500" : "bg-emerald-500/10 text-emerald-500"
                                            )}>
                                                {member.role === 'BUILDER_ADMIN' ? <ShieldCheck className="h-3 w-3 mr-1" /> : null}
                                                {member.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground font-medium">
                                            {new Date(member.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right px-6">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuLabel>Permissions</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => handleRoleUpdate(member.id, member.role === 'STAFF' ? 'BUILDER_ADMIN' : 'STAFF')}>
                                                        Toggle Admin Role
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive" onClick={() => handleDeleteStaff(member.id)}>
                                                        <Trash2 className="h-4 w-4 mr-2" /> Revoke Access
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </main>
        </div>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ")
}
