"use client"

import * as React from "react"
import {
  Building2,
  ChevronRight,
  LayoutDashboard,
  Users,
  Box,
  CreditCard,
  FileText,
  PieChart,
  Settings,
  PlusCircle,
  Building,
  Shield,
} from "lucide-react"
import { useTenant } from "@/components/tenant-provider"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

// Sample navigation data based on the business domain
const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Builders",
      url: "/builders",
      icon: Building2,
    },
    {
      title: "Projects",
      url: "/projects",
      icon: Building,
    },
    {
      title: "Inventory",
      url: "/inventory",
      icon: Box,
    },
    {
      title: "Investors",
      url: "/investors",
      icon: Users,
    },
    {
      title: "Transactions",
      url: "/transactions",
      icon: CreditCard,
    },
    {
      title: "Reports",
      url: "/reports",
      icon: FileText,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { tenantId, isSuperAdmin } = useTenant()

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50" {...props}>
      <SidebarHeader className="border-b border-border/50 px-4 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden">
            <span className="truncate font-semibold text-foreground leading-none lowercase">
              {tenantId}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              Active Instance
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="px-2">
          {data.navMain.map((item) => {
            // Role-based visibility
            if (item.title === "Builders" && !isSuperAdmin) {
              return null
            }

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton tooltip={item.title} asChild>
                  <a href={item.url} className="flex items-center gap-3 px-3 py-6">
                    <item.icon className="h-5 w-5" />
                    <span className="font-medium">{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t border-border/50 p-4 space-y-1">
        <a href="/settings/staff" className="flex items-center gap-3 px-2 py-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors group">
          <Shield className="h-4 w-4 group-hover:text-primary transition-colors" />
          <span>Staff Access</span>
        </a>
        <div className="flex items-center gap-3 px-2 py-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
