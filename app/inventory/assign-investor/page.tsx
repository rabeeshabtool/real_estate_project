"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
    Save,
    User,
    Building2,
    Hash,
    Loader2,
    ArrowLeft,
    CheckCircle2
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardHeader } from "@/components/dashboard-header"
import { getUnitForBooking } from "../../transactions/bookings/actions"
import { getInvestors, assignInventoryToInvestor } from "../../investors/actions"

export default function AssignInvestorPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const unitId = searchParams.get("unitId")

    const [isLoading, setIsLoading] = React.useState(true)
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [unit, setUnit] = React.useState<any>(null)
    const [investors, setInvestors] = React.useState<any[]>([])
    const [selectedInvestorId, setSelectedInvestorId] = React.useState<string>("")

    React.useEffect(() => {
        async function loadData() {
            if (!unitId) {
                router.push("/inventory")
                return
            }

            const [unitData, investorsData] = await Promise.all([
                getUnitForBooking(unitId),
                getInvestors()
            ])

            setUnit(unitData)
            setInvestors(investorsData)
            setIsLoading(false)
        }
        loadData()
    }, [unitId, router])

    async function handleAssign() {
        if (!selectedInvestorId || !unitId) return

        setIsSubmitting(true)
        try {
            const result = await assignInventoryToInvestor(unitId, selectedInvestorId)
            if (result.success) {
                router.push("/inventory")
            } else {
                alert(`Error: ${result.error}`)
            }
        } catch (error) {
            console.error(error)
            alert("An unexpected error occurred.")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 max-w-2xl mx-auto w-full space-y-8">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Assign Investor</h1>
                        <p className="text-muted-foreground mt-1">Assign this unit to an investor's portfolio.</p>
                    </div>
                </div>

                <div className="grid gap-8">
                    {/* Unit Summary */}
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">Target Unit</CardTitle>
                        </CardHeader>
                        <CardContent className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <Building2 className="h-10 w-10 text-primary" />
                                <div>
                                    <h3 className="text-xl font-bold">{unit?.unitIdFormatted}</h3>
                                    <p className="text-sm text-muted-foreground">{unit?.project?.name} • {unit?.block?.name || "General"}</p>
                                </div>
                            </div>
                            <div className="text-right font-mono font-bold text-lg">
                                ₨ {parseFloat(unit?.price?.toString() || "0").toLocaleString()}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Investor Selection */}
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5 text-primary" />
                                Select Investor
                            </CardTitle>
                            <CardDescription>Only registered investors appear in this list.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Investor</label>
                                <Select value={selectedInvestorId} onValueChange={setSelectedInvestorId}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select an investor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {investors.map((inv) => (
                                            <SelectItem key={inv.id} value={inv.id}>
                                                {inv.name} ({inv.investorIdFormatted})
                                            </SelectItem>
                                        ))}
                                        {investors.length === 0 && (
                                            <SelectItem value="none" disabled>No investors registered</SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <Button variant="outline" onClick={() => router.back()}>
                                    Cancel
                                </Button>
                                <Button
                                    className="bg-primary hover:bg-primary/90"
                                    disabled={!selectedInvestorId || isSubmitting}
                                    onClick={handleAssign}
                                >
                                    {isSubmitting ? (
                                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Assigning...</>
                                    ) : (
                                        <><CheckCircle2 className="h-4 w-4 mr-2" /> Complete Assignment</>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
