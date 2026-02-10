"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { Receipt, Calendar, CreditCard } from "lucide-react"

interface UnitLedgerProps {
    payments: any[]
}

export function UnitLedger({ payments }: UnitLedgerProps) {
    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-primary" />
                    Payment History
                </CardTitle>
                <CardDescription>Chronological record of all confirmed receipts.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {payments.length === 0 ? (
                        <p className="text-sm text-center text-muted-foreground py-10">No payments recorded yet.</p>
                    ) : (
                        <div className="relative overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground border-b border-border/50">
                                    <tr>
                                        <th className="px-4 py-3">Date</th>
                                        <th className="px-4 py-3">Receipt #</th>
                                        <th className="px-4 py-3">Mode</th>
                                        <th className="px-4 py-3 text-right">Amount (PKR)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    {payments.map((p) => (
                                        <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-4 font-medium">{format(new Date(p.paymentDate), 'MMM dd, yyyy')}</td>
                                            <td className="px-4 py-4">
                                                <Badge variant="outline" className="font-mono text-[10px] bg-background">
                                                    {p.receiptNo || "N/A"}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <CreditCard className="h-3 w-3 text-muted-foreground" />
                                                    {p.paymentMode}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 text-right font-black text-primary">
                                                ₨ {parseFloat(p.amount.toString()).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
