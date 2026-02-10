"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter, useSearchParams } from "next/navigation"
import {
    Save,
    User,
    ArrowRightLeft,
    Calendar,
    Building2,
    Loader2,
    ArrowLeft,
    CreditCard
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardHeader } from "@/components/dashboard-header"
import { createTransfer, getUnitsForTransfer } from "../actions"

const transferFormSchema = z.object({
    unitId: z.string().min(1, "Unit selection is required"),
    fromCustomer: z.string().min(3, "Seller name is required"),
    fromCnic: z.string().optional(),
    toCustomer: z.string().min(3, "Buyer name is required"),
    toCnic: z.string().optional(),
    transferFee: z.coerce.number().min(0),
})

export default function NewTransferPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const unitIdParam = searchParams.get("unitId")

    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [units, setUnits] = React.useState<any[]>([])
    const [isLoadingUnits, setIsLoadingUnits] = React.useState(true)

    const form = useForm<z.infer<typeof transferFormSchema>>({
        resolver: zodResolver(transferFormSchema),
        defaultValues: {
            unitId: unitIdParam || "",
            fromCustomer: "",
            fromCnic: "",
            toCustomer: "",
            toCnic: "",
            transferFee: 0,
        },
    })

    React.useEffect(() => {
        async function loadUnits() {
            const fetchedUnits = await getUnitsForTransfer()
            setUnits(fetchedUnits)
            setIsLoadingUnits(false)

            // Auto-fill fromCustomer if a unit is pre-selected and has a booking
            if (unitIdParam) {
                const selected = fetchedUnits.find(u => u.id === unitIdParam)
                if (selected && selected.bookings?.[0]) {
                    form.setValue("fromCustomer", selected.bookings[0].customerName)
                    form.setValue("fromCnic", selected.bookings[0].customerCnic || "")
                }
            }
        }
        loadUnits()
    }, [unitIdParam, form])

    async function onSubmit(values: z.infer<typeof transferFormSchema>) {
        setIsSubmitting(true)
        try {
            const result = await createTransfer(values)
            if (result.success) {
                router.push("/transactions/transfers")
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

    const selectedUnitId = form.watch("unitId")
    const selectedUnitDetails = units.find(u => u.id === selectedUnitId)

    // Update 'fromCustomer' when unit selection changes
    React.useEffect(() => {
        if (selectedUnitDetails && selectedUnitDetails.bookings?.[0]) {
            form.setValue("fromCustomer", selectedUnitDetails.bookings[0].customerName)
            form.setValue("fromCnic", selectedUnitDetails.bookings[0].customerCnic || "")
        }
    }, [selectedUnitId, selectedUnitDetails, form])

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => router.back()}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground">Record Transfer</h1>
                            <p className="text-muted-foreground mt-1">Official log for property ownership transfer.</p>
                        </div>
                    </div>
                </div>

                <Form {...form}>
                    <form className="space-y-8">
                        {/* Unit Selection */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">
                                    <Building2 className="h-5 w-5" />
                                    Select Inventory Unit
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="unitId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Inventory Unit</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                disabled={!!unitIdParam}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="h-12">
                                                        <SelectValue placeholder={isLoadingUnits ? "Loading units..." : "Select a unit to transfer"} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {units.map((u) => (
                                                        <SelectItem key={u.id} value={u.id}>
                                                            {u.unitIdFormatted} - {u.project?.name} ({u.bookings?.[0]?.customerName || "No Owner"})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormDescription>
                                                Only SOLD or BOOKED units are eligible for transfer.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        <div className="grid md:grid-cols-2 gap-8 mt-8">
                            {/* Seller Information */}
                            <Card className="border-rose-500/20 bg-rose-500/5">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-rose-500">
                                        <User className="h-5 w-5" />
                                        Seller (Transfer From)
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="fromCustomer"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Existing Owner Name" {...field} readOnly />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="fromCnic"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>CNIC</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="42XXX-XXXXXXX-X" {...field} readOnly />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                            </Card>

                            {/* Buyer Information */}
                            <Card className="border-emerald-500/20 bg-emerald-500/5">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-emerald-500">
                                        <User className="h-5 w-5" />
                                        Buyer (Transfer To)
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="toCustomer"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="New Buyer Name" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="toCnic"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>CNIC</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="42XXX-XXXXXXX-X" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                            </Card>
                        </div>

                        {/* Financial Details */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-primary" />
                                    Financials
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="transferFee"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Transfer Fee (PKR)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" className="font-mono text-primary font-bold text-lg" {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                The processing fee charged for this transfer.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        <div className="flex justify-end gap-3 pb-8">
                            <Button variant="outline" type="button" onClick={() => router.back()}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-primary hover:bg-primary/90 min-w-[150px]"
                                disabled={isSubmitting}
                                onClick={form.handleSubmit(onSubmit)}
                            >
                                {isSubmitting ? (
                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Logging...</>
                                ) : (
                                    <><Save className="h-4 w-4 mr-2" /> Complete Transfer</>
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </main>
        </div>
    )
}
