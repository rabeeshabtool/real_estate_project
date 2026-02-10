"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter } from "next/navigation"
import {
    Save,
    User,
    CreditCard,
    PieChart,
    Hash,
    Loader2,
    ArrowLeft
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardHeader } from "@/components/dashboard-header"
import { createInvestor } from "../actions"

const investorFormSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    cnic: z.string().min(13, "Valid CNIC is required (e.g. 4210112345671)"),
    investmentAmount: z.coerce.number().min(0, "Amount cannot be negative"),
    sharePercentage: z.coerce.number().min(0).max(100, "Percentage must be between 0 and 100"),
})

export default function NewInvestorPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = React.useState(false)

    const form = useForm<z.infer<typeof investorFormSchema>>({
        resolver: zodResolver(investorFormSchema),
        defaultValues: {
            name: "",
            cnic: "",
            investmentAmount: 0,
            sharePercentage: 0,
        },
    })

    async function onSubmit(values: z.infer<typeof investorFormSchema>) {
        setIsSubmitting(true)
        try {
            const result = await createInvestor(values)
            if (result.success) {
                router.push("/investors")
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

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 max-w-2xl mx-auto w-full space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => router.back()}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Register Investor</h1>
                            <p className="text-muted-foreground mt-1">Add a new investor to your project pool.</p>
                        </div>
                    </div>
                </div>

                <Form {...form}>
                    <form className="space-y-8">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5 text-primary" />
                                    Investor Particulars
                                </CardTitle>
                                <CardDescription>Enter the personal and financial details of the investor.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Muhammad Ahmed" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="cnic"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>CNIC Number</FormLabel>
                                            <FormControl>
                                                <Input placeholder="42XXX-XXXXXXX-X" {...field} />
                                            </FormControl>
                                            <FormDescription>13 digits without dashes is also accepted.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="investmentAmount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Initial Investment (PKR)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" placeholder="0" className="font-mono" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="sharePercentage"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Profit Share (%)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" placeholder="0" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex justify-end gap-3">
                            <Button variant="outline" type="button" onClick={() => router.back()}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-primary hover:bg-primary/90"
                                disabled={isSubmitting}
                                onClick={form.handleSubmit(onSubmit)}
                            >
                                {isSubmitting ? (
                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Registering...</>
                                ) : (
                                    <><Save className="h-4 w-4 mr-2" /> Register Investor</>
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </main>
        </div>
    )
}
