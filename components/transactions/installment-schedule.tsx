"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { Calendar, Clock, CheckCircle2, AlertCircle } from "lucide-react"

interface InstallmentScheduleProps {
    installments: any[]
}

export function InstallmentSchedule({ installments }: InstallmentScheduleProps) {
    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-indigo-500" />
                    Payment Schedule
                </CardTitle>
                <CardDescription>Upcoming and completed installment milestones.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {installments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 bg-muted/20 rounded-2xl border border-dashed border-border/50">
                            <Clock className="h-10 w-10 text-muted-foreground/30 mb-2" />
                            <p className="text-sm text-muted-foreground">No installment plan defined.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {installments.map((inst) => {
                                const isPastDue = new Date(inst.dueDate) < new Date() && inst.status !== "PAID"
                                return (
                                    <div key={inst.id} className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50 hover:bg-background transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${inst.status === "PAID" ? "bg-emerald-500/10 text-emerald-500" :
                                                    isPastDue ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
                                                }`}>
                                                {inst.status === "PAID" ? <CheckCircle2 className="h-5 w-5" /> :
                                                    isPastDue ? <AlertCircle className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold">{format(new Date(inst.dueDate), 'MMMM yyyy')}</p>
                                                <p className="text-[10px] text-muted-foreground uppercase font-black">Due: {format(new Date(inst.dueDate), 'MMM dd, yyyy')}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-black">₨ {parseFloat(inst.amount.toString()).toLocaleString()}</p>
                                            <Badge variant={inst.status === "PAID" ? "default" : isPastDue ? "destructive" : "outline"} className="text-[9px] transform scale-90 -mr-2">
                                                {inst.status}
                                            </Badge>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
