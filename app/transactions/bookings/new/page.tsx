"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter, useSearchParams } from "next/navigation"
import {
    Save,
    User,
    CreditCard,
    Calendar,
    Building2,
    Hash,
    Info,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardHeader } from "@/components/dashboard-header"
import { createBooking, getUnitForBooking } from "../actions"

const bookingFormSchema = z.object({
    unitId: z.string().min(1, "Unit is required"),
    customerName: z.string().min(3, "Customer name must be at least 3 characters"),
    customerCnic: z.string().optional(),
    customerPhone: z.string().min(10, "Valid phone number is required"),
    amountReceived: z.coerce.number().min(1, "Amount received must be greater than 0"),
    paymentMode: z.string().min(1, "Payment mode is required"),
    receiptNo: z.string().optional(),
    holdExpiresAt: z.string().optional(),
    installmentCount: z.coerce.number().min(0, "Invalid number of installments"),
})

type BookingFormValues = z.infer<typeof bookingFormSchema>

export default function NewBookingPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const unitIdParam = searchParams.get("unitId")

    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [selectedUnit, setSelectedUnit] = React.useState<any>(null)

    const form = useForm<BookingFormValues>({
        resolver: zodResolver(bookingFormSchema),
        defaultValues: {
            unitId: unitIdParam || "",
            customerName: "",
            customerPhone: "",
            amountReceived: 0,
            paymentMode: "Cash",
            installmentCount: 0,
            customerCnic: "",
            receiptNo: "",
        },
    })

    React.useEffect(() => {
        if (unitIdParam) {
            async function loadUnit() {
                const unit = await getUnitForBooking(unitIdParam as string)
                setSelectedUnit(unit)
            }
            loadUnit()
        }
    }, [unitIdParam])

    async function onSubmit(values: BookingFormValues) {
        setIsSubmitting(true)
        try {
            const result = await createBooking(values)
            if (result.success) {
                router.push("/transactions/bookings")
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

            <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => router.back()}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">New Booking</h1>
                            <p className="text-muted-foreground mt-1">Reserve a unit and record customer details.</p>
                        </div>
                    </div>
                    <Button
                        onClick={form.handleSubmit(onSubmit)}
                        className="bg-primary hover:bg-primary/90"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</>
                        ) : (
                            <><Save className="h-4 w-4 mr-2" /> Confirm Booking</>
                        )}
                    </Button>
                </div>

                {selectedUnit && (
                    <Card className="border-primary/20 bg-primary/5">
                        <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
                                    <Building2 className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold">{selectedUnit.unitIdFormatted}</h3>
                                    <p className="text-sm text-muted-foreground">{selectedUnit.project?.name} • {selectedUnit.block?.name || "General"}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Unit Price</p>
                                <p className="text-2xl font-mono font-bold text-primary">₨ {parseFloat(selectedUnit.price.toString()).toLocaleString()}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Form {...form}>
                    <form className="space-y-8">
                        {/* Customer Information */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5 text-primary" />
                                    Customer Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="customerName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="John Doe" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="customerPhone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Phone Number</FormLabel>
                                            <FormControl>
                                                <Input placeholder="03XXXXXXXXX" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="customerCnic"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>CNIC (Optional)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="42XXX-XXXXXXX-X" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Payment Details */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-primary" />
                                    Payment Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="amountReceived"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Amount Received (PKR)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" className="font-mono text-primary font-bold" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="paymentMode"
                                    render={({ field }) => (
                                        <FormItem tabIndex={0}>
                                            <FormLabel>Mode of Payment</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select mode" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Cash">Cash</SelectItem>
                                                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                                                    <SelectItem value="Cheque">Cheque</SelectItem>
                                                    <SelectItem value="Pay Order">Pay Order</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="receiptNo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Receipt / Transaction #</FormLabel>
                                            <FormControl>
                                                <Input placeholder="KB-REC-XXXX" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="holdExpiresAt"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Temporary Hold Expiry (Optional)</FormLabel>
                                            <FormControl>
                                                <Input type="date" {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                If set, unit will be marked "ON HOLD" until this date.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="installmentCount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Number of Installments</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                Remaining balance will be divided into this many monthly installments.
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
                                className="bg-primary hover:bg-primary/90"
                                disabled={isSubmitting}
                                onClick={form.handleSubmit(onSubmit)}
                            >
                                {isSubmitting ? (
                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</>
                                ) : (
                                    <><Save className="h-4 w-4 mr-2" /> Confirm Booking</>
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </main>
        </div>
    )
}
