"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    LayoutDashboard,
    Building2,
    Settings,
    ShieldCheck,
    LogOut,
    Menu,
    X,
    ChevronRight,
    Search,
    Bell,
    Globe
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(true)

    const navItems = [
        { label: "Overview", icon: LayoutDashboard, href: "/admin" },
        { label: "Entity Management", icon: Building2, href: "/admin/builders" },
        { label: "Global Inventory", icon: Globe, href: "/admin/inventory" },
        { label: "Security & Roles", icon: ShieldCheck, href: "/admin/security" },
        { label: "Platform Settings", icon: Settings, href: "/admin/settings" },
    ]

    return (
        <div className="flex h-screen bg-[#050505] text-slate-200 overflow-hidden font-sans">
            {/* Sidebar */}
            <aside
                className={cn(
                    "relative z-40 h-screen transition-all duration-500 ease-in-out border-r border-white/5 bg-black/40 backdrop-blur-2xl flex flex-col shadow-2xl shadow-primary/5",
                    isSidebarOpen ? "w-64" : "w-20"
                )}
            >
                {/* Logo Section */}
                <div className="h-20 flex items-center px-6 gap-3 border-bottom border-white/5">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                        <ShieldCheck className="h-5 w-5 text-white" />
                    </div>
                    {isSidebarOpen && (
                        <div className="flex flex-col">
                            <span className="font-black tracking-tighter text-lg leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 font-mono">
                                PLATFORM<span className="text-indigo-500">.</span>X
                            </span>
                            <span className="text-[9px] uppercase tracking-widest font-bold text-slate-500">Super Admin Node</span>
                        </div>
                    )}
                </div>

                {/* Nav Items */}
                <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link key={item.href} href={item.href}>
                                <div className={cn(
                                    "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group cursor-pointer",
                                    isActive
                                        ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner"
                                        : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
                                )}>
                                    <item.icon className={cn(
                                        "h-5 w-5 shrink-0 transition-transform duration-300",
                                        isActive ? "scale-110" : "group-hover:scale-110"
                                    )} />
                                    {isSidebarOpen && <span className="text-sm font-bold tracking-tight">{item.label}</span>}
                                    {isActive && isSidebarOpen && <ChevronRight className="h-3 w-3 ml-auto animate-pulse" />}
                                </div>
                            </Link>
                        )
                    })}
                </nav>

                {/* Bottom Section */}
                <div className="p-3 mt-auto border-t border-white/5 bg-white/2">
                    <div className={cn(
                        "flex items-center gap-3 px-3 py-3 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer group"
                    )}>
                        <LogOut className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                        {isSidebarOpen && <span className="text-sm font-bold">Disconnect</span>}
                    </div>
                </div>

                {/* Toggle Button */}
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="absolute -right-3 top-24 h-6 w-6 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors shadow-lg z-50 hover:bg-indigo-600 hover:border-indigo-400"
                >
                    {isSidebarOpen ? <X className="h-3 w-3" /> : <Menu className="h-3 w-3" />}
                </button>
            </aside>

            {/* Main Content Container */}
            <div className="flex-1 flex flex-col relative overflow-hidden">
                {/* Navbar */}
                <header className="h-20 flex items-center justify-between px-8 bg-black/20 backdrop-blur-xl border-b border-white/5 sticky top-0 z-30">
                    <div className="flex items-center gap-6 flex-1 max-w-xl">
                        <div className="relative w-full group">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <Input
                                placeholder="Search builders, projects, logs..."
                                className="pl-10 h-10 bg-white/5 border-white/10 focus-visible:ring-indigo-500 transition-all text-sm rounded-xl placeholder:text-slate-600 focus:bg-white/10"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <button className="relative h-10 w-10 flex items-center justify-center rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50" />
                        </button>

                        <div className="h-8 w-px bg-white/10 mx-2" />

                        <div className="flex items-center gap-3">
                            <div className="text-right flex flex-col">
                                <span className="text-sm font-bold text-slate-200 leading-tight">System Admin</span>
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Super Node 01</span>
                            </div>
                            <Avatar className="h-10 w-10 border border-white/20 shadow-xl">
                                <AvatarFallback className="bg-indigo-600 text-white font-black">SA</AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto custom-scrollbar">
                    {children}
                </main>
            </div>
        </div>
    )
}
