"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter } from "next/navigation"
import {
    Save,
    CreditCard,
    Calendar,
    Hash,
    Loader2,
    ArrowLeft,
    FileText,
    Search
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
import { Textarea } from "@/components/ui/textarea"
import { DashboardHeader } from "@/components/dashboard-header"
import { createPayment, getBookingsForPayment } from "../actions"

const paymentFormSchema = z.object({
    bookingId: z.string().min(1, "Booking selection is required"),
    amount: z.coerce.number().min(1, "Amount must be greater than 0"),
    paymentDate: z.string().min(1, "Payment date is required"),
    paymentMode: z.string().min(1, "Payment mode is required"),
    receiptNo: z.string().optional(),
    description: z.string().optional(),
})

export default function NewPaymentPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [bookings, setBookings] = React.useState<any[]>([])
    const [loadingBookings, setLoadingBookings] = React.useState(true)

    const form = useForm<z.infer<typeof paymentFormSchema>>({
        resolver: zodResolver(paymentFormSchema),
        defaultValues: {
            bookingId: "",
            amount: 0,
            paymentDate: new Date().toISOString().split('T')[0],
            paymentMode: "Cash",
            description: "",
        },
    })

    React.useEffect(() => {
        async function loadBookings() {
            const data = await getBookingsForPayment()
            setBookings(data)
            setLoadingBookings(false)
        }
        loadBookings()
    }, [])

    async function onSubmit(values: z.infer<typeof paymentFormSchema>) {
        setIsSubmitting(true)
        try {
            const result = await createPayment(values)
            if (result.success) {
                router.push("/transactions/payments")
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
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Record Payment</h1>
                        <p className="text-muted-foreground mt-1">Record an installment or payment against a booking.</p>
                    </div>
                </div>

                <Form {...form}>
                    <form className="space-y-8">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Search className="h-5 w-5 text-primary" />
                                    Select Booking
                                </CardTitle>
                                <CardDescription>Identify the unit and customer for this payment.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="bookingId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Booking / Unit</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="h-12 border-primary/20 bg-primary/5 focus:ring-primary/20">
                                                        <SelectValue placeholder={loadingBookings ? "Loading bookings..." : "Select a booking unit"} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {bookings.map((b) => (
                                                        <SelectItem key={b.id} value={b.id}>
                                                            <div className="flex flex-col">
                                                                <span className="font-bold">{b.unit?.unitIdFormatted} - {b.customerName}</span>
                                                                <span className="text-[10px] text-muted-foreground">Unit Price: ₨ {parseFloat(b.unit?.price?.toString()).toLocaleString()}</span>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                    {bookings.length === 0 && !loadingBookings && (
                                                        <SelectItem value="none" disabled>No active bookings found</SelectItem>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-primary" />
                                    Payment Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="amount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Amount Paid (PKR)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" placeholder="0" className="font-mono text-lg font-bold text-primary" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="paymentDate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Payment Date</FormLabel>
                                                <FormControl>
                                                    <Input type="date" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="paymentMode"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mode</FormLabel>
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
                                                        <SelectItem value="Online">Online Payment</SelectItem>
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
                                                <FormLabel>Receipt / Voucher #</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="KB-PAY-XXXX" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Notes / Description</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Enter any additional details about this payment..."
                                                    className="resize-none"
                                                    {...field}
                                                />
                                            </FormControl>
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
                                    <><Save className="h-4 w-4 mr-2" /> Save Transaction</>
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </main>
        </div>
    )
}
