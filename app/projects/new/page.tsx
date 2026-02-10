"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { LayoutGrid, Save, X, Loader2, MapPin, ShieldCheck, Info } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createProject } from "../actions"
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

const projectFormSchema = z.object({
    name: z.string().min(2, {
        message: "Project name must be at least 2 characters.",
    }),
    type: z.enum(["HOUSING_SOCIETY", "APARTMENT", "VILLA", "COMMERCIAL", "MIXED_USE"]),
    description: z.string().optional(),
    city: z.string().min(2),
    area: z.string().min(2),
    address: z.string().optional(),
    totalLandArea: z.string().optional(), // Using string for Decimal compatibility in form
    launchStatus: z.enum(["PRE_LAUNCH", "LAUNCHED", "COMPLETED"]),
    possessionStatus: z.enum(["ON_GOING", "READY", "HANDED_OVER"]),
    nocStatus: z.string().optional(),
})

export default function NewProjectPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)

    const form = useForm<z.infer<typeof projectFormSchema>>({
        resolver: zodResolver(projectFormSchema),
        defaultValues: {
            name: "",
            type: "HOUSING_SOCIETY",
            city: "Karachi",
            area: "",
            address: "",
            launchStatus: "PRE_LAUNCH",
            possessionStatus: "ON_GOING",
            nocStatus: "Pending",
        },
    })

    async function onSubmit(values: z.infer<typeof projectFormSchema>) {
        setIsSubmitting(true)
        try {
            const result = await createProject(values)
            if (result.success) {
                router.push("/projects")
                router.refresh()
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
            <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-10">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">Initialize Project</h1>
                        <p className="text-muted-foreground flex items-center gap-2">
                            <LayoutGrid className="h-4 w-4" /> Deploy a new real estate venture to the platform.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => router.back()} className="h-11 px-6">
                            <X className="mr-2 h-4 w-4" /> Cancel
                        </Button>
                        <Button onClick={form.handleSubmit(onSubmit)} className="h-11 px-8 font-bold" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deploying...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" /> Launch Project
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-8">
                        <Form {...form}>
                            <form className="space-y-8">
                                {/* Section 1: Basic Information */}
                                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 mb-1">
                                            <Info className="h-4 w-4 text-primary" />
                                            <CardTitle className="text-lg">Project Identity</CardTitle>
                                        </div>
                                        <CardDescription>Core branding and project classification.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-6">
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="name"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Venture Name</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g. Silver Oaks Residency" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="type"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Project Category</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger className="bg-muted/30 border-none h-11">
                                                                    <SelectValue placeholder="Select type" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="HOUSING_SOCIETY">Housing Society</SelectItem>
                                                                <SelectItem value="APARTMENT">Apartment Complex</SelectItem>
                                                                <SelectItem value="VILLA">Villa Project</SelectItem>
                                                                <SelectItem value="COMMERCIAL">Commercial Mall</SelectItem>
                                                                <SelectItem value="MIXED_USE">Mixed Use</SelectItem>
                                                            </SelectContent>
                                                        </Select>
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
                                                    <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Public Description</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            placeholder="Describe the vision, amenities, and USPs..."
                                                            className="bg-muted/30 border-none min-h-[120px]"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </CardContent>
                                </Card>

                                {/* Section 2: Location & Land */}
                                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 mb-1">
                                            <MapPin className="h-4 w-4 text-primary" />
                                            <CardTitle className="text-lg">Geographic Footprint</CardTitle>
                                        </div>
                                        <CardDescription>Specify the physical location and land details.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-6">
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="city"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">City</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g. Karachi" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="area"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Area / Sector</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g. DHA Phase 8" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="address"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Exact Address</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="Plot#, Street#, Landmark" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="totalLandArea"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Land Area (Sq Yds)</FormLabel>
                                                        <FormControl>
                                                            <Input type="number" placeholder="e.g. 5000" className="bg-muted/30 border-none h-11" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </form>
                        </Form>
                    </div>

                    {/* Sidebar: Compliance & Status */}
                    <div className="space-y-8">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm sticky top-8">
                            <CardHeader>
                                <div className="flex items-center gap-2 mb-1">
                                    <ShieldCheck className="h-4 w-4 text-primary" />
                                    <CardTitle className="text-base font-bold">Compliance Status</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Form {...form}>
                                    <form className="space-y-6">
                                        <FormField
                                            control={form.control}
                                            name="launchStatus"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Launch Status</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="bg-background/50 border-none h-9 text-xs">
                                                                <SelectValue placeholder="Select status" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="PRE_LAUNCH">Pre-Launch</SelectItem>
                                                            <SelectItem value="LAUNCHED">Launched</SelectItem>
                                                            <SelectItem value="COMPLETED">Completed</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="possessionStatus"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Possession Lifecycle</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="bg-background/50 border-none h-9 text-xs">
                                                                <SelectValue placeholder="Select status" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="ON_GOING">On-Going</SelectItem>
                                                            <SelectItem value="READY">Ready for Possession</SelectItem>
                                                            <SelectItem value="HANDED_OVER">Handed Over</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="nocStatus"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">NOC / Legal Status</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g. SBCA Approved" className="bg-background/50 border-none h-9 text-xs" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </form>
                                </Form>

                                <div className="pt-4 border-t border-border/50">
                                    <div className="flex items-center justify-between text-xs mb-4">
                                        <span className="text-muted-foreground">Auto-ID Assignment</span>
                                        <Badge variant="outline" className="text-[10px] font-mono transform scale-90">Auto-Gen</Badge>
                                    </div>
                                    <Button onClick={form.handleSubmit(onSubmit)} className="w-full bg-primary font-bold h-11" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Registering Project...
                                            </>
                                        ) : (
                                            "Confirm & Deploy"
                                        )}
                                    </Button>
                                    <p className="text-[10px] text-center text-muted-foreground mt-4 leading-relaxed">
                                        Project deployment will initialize the inventory matrix and agent dashboards.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    )
}
