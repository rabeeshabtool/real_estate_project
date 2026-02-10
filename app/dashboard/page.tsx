import { Building2, Home, Users, BarChart3, ArrowUpRight, TrendingUp, Clock, AlertCircle, ArrowRightLeft, CheckCircle2, Wallet, PhilippinePeso } from "lucide-react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getRecentTransactions, getExpiringHolds } from "../projects/actions"
import { getDashboardSummary } from "./actions"

export default async function Dashboard() {
  const [stats, recentTransactions, expiringHolds] = await Promise.all([
    getDashboardSummary(),
    getRecentTransactions(),
    getExpiringHolds()
  ])

  return (
    <div className="flex flex-col">
      <DashboardHeader />

      <main className="flex-1 p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Page Title & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard Overview</h1>
            <p className="text-muted-foreground mt-1">Real-time insights across all builders and projects.</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1 border-primary/20 bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px]">
              System Status: Optimal
            </Badge>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Projects</CardTitle>
              <Building2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.projectCount}</div>
              <p className="text-[10px] text-muted-foreground mt-1.5 font-bold uppercase">Development Ventures</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Recovery</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalValue}</div>
              <p className="text-[10px] text-emerald-500 mt-1.5 flex items-center gap-1 font-bold uppercase">
                ₨ {stats.totalCollections.toLocaleString()} Recovered
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Outstanding Balance</CardTitle>
              <Wallet className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₨ {(stats.outstandingBalance / 1_000_000).toFixed(1)}M</div>
              <p className="text-[10px] text-amber-500 mt-1.5 flex items-center gap-1 font-bold uppercase">
                ₨ {stats.outstandingBalance.toLocaleString()} Pending
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Sold Units</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.inventory.sold}</div>
              <p className="text-[10px] text-muted-foreground mt-1.5 font-bold uppercase">
                {((stats.inventory.sold / (stats.inventory.total || 1)) * 100).toFixed(1)}% of {stats.inventory.total} Units
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity & Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4 border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Recent Sales Transactions</CardTitle>
              <CardDescription className="text-xs uppercase tracking-tight">Latest booking records from the field.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recentTransactions.length === 0 ? (
                  <div className="py-10 text-center opacity-50 space-y-2">
                    <BarChart3 className="mx-auto h-10 w-10 text-muted-foreground" />
                    <p className="text-sm font-medium">No recent transactions found.</p>
                  </div>
                ) : recentTransactions.map((booking: any) => (
                  <div key={booking.id} className="flex items-center justify-between group transition-colors hover:bg-muted/30 p-2 rounded-lg cursor-default">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold shadow-inner">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{booking.unit?.unitIdFormatted}</p>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                          {booking.unit?.project?.name} • {booking.unit?.block?.name || "General"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary font-mono">₨ {parseFloat(booking.amountReceived?.toString()).toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase">{new Date(booking.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3 border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Needs Attention</CardTitle>
              <CardDescription className="text-xs uppercase tracking-tight">Inventory holds and critical follow-ups.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {expiringHolds.length === 0 ? (
                  <div className="py-10 text-center opacity-50 flex flex-col items-center gap-2">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                    <p className="text-xs font-bold uppercase tracking-widest">All clear: No urgent holds</p>
                  </div>
                ) : expiringHolds.map((hold: any) => (
                  <div key={hold.id} className="flex items-start gap-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 group transition-all hover:bg-amber-500/20">
                    <Clock className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-amber-600">Hold Expiring: {hold.unit?.unitIdFormatted}</p>
                      <p className="text-[10px] mt-1 font-medium opacity-80">{hold.customerName}'s hold expires on {new Date(hold.holdExpiresAt).toLocaleDateString()}.</p>
                    </div>
                  </div>
                ))}

                {stats.totalTransfers > 0 && stats.totalTransfers < 5 && (
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-blue-500" />
                    <div>
                      <p className="text-sm font-bold text-blue-600">Recent Transfers: {stats.totalTransfers}</p>
                      <p className="text-[10px] mt-1 font-medium opacity-80">Check the Transfers module for ownership updates.</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
