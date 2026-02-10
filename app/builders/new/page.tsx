"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { Building2, Save, X, Loader2 } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createBuilder } from "../actions"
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
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardHeader } from "@/components/dashboard-header"

const builderFormSchema = z.object({
    builder_name: z.string().min(2, {
        message: "Builder name must be at least 2 characters.",
    }),
    builder_type: z.enum(["private_limited", "proprietor", "developer_builder", "jv_partner"]),
    registration_number: z.string().optional(),
    ntn: z.string().min(7, { message: "Valid NTN is required." }),
    strn: z.string().optional(),
    year_established: z.string().regex(/^\d{4}$/, "Must be a 4-digit year").optional(),
    authorized_signatory_name: z.string().min(2),
    authorized_signatory_cnic: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, "Invalid CNIC format"),
    primary_contact_person: z.string().min(2),
    contact_number: z.string().min(10),
    email_address: z.string().email(),
    website: z.string().url().optional().or(z.string().length(0)),
    city: z.enum(["Karachi", "Lahore", "Islamabad"]),
    area: z.string().min(2),
    office_address: z.string().min(5),
    project_limit: z.coerce.number().min(1).default(1),
    // Banking Details
    bank_name: z.string().min(2),
    account_title: z.string().min(2),
    account_number: z.string().min(10),
    iban: z.string().min(24),
    branch_name: z.string().min(2),
})

export default function NewBuilderPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)

    const form = useForm({
        resolver: zodResolver(builderFormSchema),
        defaultValues: {
            builder_name: "",
            builder_type: "private_limited",
            registration_number: "",
            ntn: "",
            strn: "",
            year_established: new Date().getFullYear().toString(),
            authorized_signatory_name: "",
            authorized_signatory_cnic: "",
            primary_contact_person: "",
            contact_number: "",
            email_address: "",
            website: "",
            city: "Karachi",
            area: "",
            office_address: "",
            project_limit: 1,
            bank_name: "",
            account_title: "",
            account_number: "",
            iban: "",
            branch_name: "",
        },
    })

    async function onSubmit(values: z.infer<typeof builderFormSchema>) {
        setIsSubmitting(true)
        try {
            const result = await createBuilder(values)
            if (result.success) {
                router.push("/builders")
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
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8 pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-[10px] h-5 border-primary/30 text-primary">Master Admin Action</Badge>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight">Onboard New Builder</h1>
                        <p className="text-muted-foreground mt-1">Initialize builder session and define operational limits.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" onClick={() => window.history.back()} className="border-border/50">
                            <X className="h-4 w-4 mr-2" /> Cancel
                        </Button>
                        <Button onClick={form.handleSubmit(onSubmit)} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20 transition-all">
                            <Save className="h-4 w-4 mr-2" /> Finalize Registration
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                {/* Section 1: Business Information */}
                                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                                    <div className="h-1 bg-primary/20 w-full" />
                                    <CardHeader>
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                                <Building2 className="h-4 w-4 text-primary" />
                                            </div>
                                            <CardTitle className="text-lg">Business Information</CardTitle>
                                        </div>
                                        <CardDescription>Core company registration and identification details.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-6 md:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="builder_name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Builder/Company Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g. Kings Builders Pvt Ltd" className="bg-muted/30 border-none h-11" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="builder_type"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Builder Type</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="bg-muted/30 border-none h-11">
                                                                <SelectValue placeholder="Select type" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="private_limited">Private Limited</SelectItem>
                                                            <SelectItem value="proprietor">Proprietor</SelectItem>
                                                            <SelectItem value="developer_builder">Developer & Builder</SelectItem>
                                                            <SelectItem value="jv_partner">JV Partner</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="registration_number"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Registration Number (SECP)</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="SECP-REG-458712" className="bg-muted/30 border-none h-11" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="ntn"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">NTN (National Tax Number)</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="1234567-8" className="bg-muted/30 border-none h-11" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="year_established"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Establishment Year</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" placeholder="2012" className="bg-muted/30 border-none h-11" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="project_limit"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Authorized Project Limit</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" className="bg-muted/30 border-none h-11 font-bold text-primary" {...field} />
                                                    </FormControl>
                                                    <FormDescription className="text-[10px]">Maximum projects this builder can create.</FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </CardContent>
                                </Card>

                                {/* Section 2: Contact & Offices */}
                                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Communication & Presence</CardTitle>
                                        <CardDescription>Official contact points and physical headquarters.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-6">
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="email_address"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Official Email</FormLabel>
                                                        <FormControl>
                                                            <Input type="email" placeholder="info@kingsbuilders.com" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="contact_number"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Primary Phone</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="+92 321 0000000" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="city"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">City</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger className="bg-muted/30 border-none h-11">
                                                                    <SelectValue placeholder="Select city" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="Karachi">Karachi</SelectItem>
                                                                <SelectItem value="Lahore">Lahore</SelectItem>
                                                                <SelectItem value="Islamabad">Islamabad</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="area"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Area/Sector</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g. DHA Phase 6" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <FormField
                                            control={form.control}
                                            name="office_address"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Complete Address</FormLabel>
                                                    <FormControl>
                                                        <Textarea placeholder="Plot 12-C, Main Khayaban-e-Ittehad..." className="bg-muted/30 border-none min-h-[100px]" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </CardContent>
                                </Card>

                                {/* Section 3: Banking Details */}
                                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Banking & Financials</CardTitle>
                                        <CardDescription>Primary collection account details for transactions.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-6 md:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="bank_name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Bank Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g. Meezan Bank" className="bg-muted/30 border-none h-11" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="account_title"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Account Title</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Company Name as per Bank" className="bg-muted/30 border-none h-11" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="account_number"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Account Number</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="012345678901" className="bg-muted/30 border-none h-11 font-mono text-sm" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="iban"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">IBAN</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="PK12MEZN..." className="bg-muted/30 border-none h-11 font-mono text-sm uppercase" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </CardContent>
                                </Card>
                            </form>
                        </Form>
                    </div>

                    {/* Sidebar: Signatory & Attachments */}
                    <div className="space-y-8">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm sticky top-8">
                            <CardHeader>
                                <CardTitle className="text-base font-bold">Registration Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-2">Signatory Details</p>
                                        <FormField
                                            control={form.control}
                                            name="authorized_signatory_name"
                                            render={({ field }) => (
                                                <FormItem className="mb-3">
                                                    <FormControl>
                                                        <Input placeholder="Signed By" className="bg-background/50 border-none h-9 text-xs" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="authorized_signatory_cnic"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input placeholder="CNIC: 42101-XXXXXXX-1" className="bg-background/50 border-none h-9 text-xs" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Compliance Status</p>
                                        <div className="flex items-center justify-between text-xs px-2">
                                            <span>NTN Verified</span>
                                            <Badge variant="outline" className="text-[10px] h-4 bg-yellow-500/10 text-yellow-500 border-none">Pending</Badge>
                                        </div>
                                        <div className="flex items-center justify-between text-xs px-2">
                                            <span>Anti-Fraud Check</span>
                                            <Badge variant="outline" className="text-[10px] h-4 bg-emerald-500/10 text-emerald-500 border-none">Passed</Badge>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    onClick={form.handleSubmit(onSubmit)}
                                    className="w-full bg-primary font-bold h-11"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Registering...
                                        </>
                                    ) : (
                                        "Submit Profile"
                                    )}
                                </Button>
                                <p className="text-[10px] text-center text-muted-foreground">
                                    Builders will receive login credentials via email once verified.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    )
}
