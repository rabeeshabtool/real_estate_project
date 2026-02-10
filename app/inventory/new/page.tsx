"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter } from "next/navigation"
import {
    Save,
    Hash,
    Info,
    Loader2,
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
import { createInventory, getProjectsAndBlocks } from "../actions"

const unitFormSchema = z.object({
    project_id: z.string().min(1, "Project is required"),
    block_id: z.string().min(1, "Block is required"),
    unit_no: z.string().min(1, "Unit number is required"),
    unit_type: z.enum(["plot", "file", "flat", "commercial"]),

    // Plot Specific
    plot_size_sq_yards: z.coerce.number().default(0),
    plot_type: z.string().default(""),

    // File Specific
    file_type: z.string().default(""),
    file_status: z.string().default(""),

    // Flat/Villa Specific
    bedroom_count: z.coerce.number().default(0),
    floor_no: z.string().default(""),

    // Commercial
    frontage_ft: z.coerce.number().default(0),

    // Common
    gross_area_sqft: z.coerce.number().default(0),
    base_price: z.coerce.number().min(0).default(0),
})

export default function NewUnitPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [projects, setProjects] = React.useState<any[]>([])
    const [availableBlocks, setAvailableBlocks] = React.useState<any[]>([])

    const form = useForm({
        resolver: zodResolver(unitFormSchema),
        defaultValues: {
            project_id: "",
            block_id: "",
            unit_no: "",
            unit_type: "plot",
            plot_size_sq_yards: 0,
            plot_type: "",
            file_type: "",
            file_status: "",
            bedroom_count: 0,
            floor_no: "",
            frontage_ft: 0,
            gross_area_sqft: 0,
            base_price: 0,
        },
    })

    // Watch the unit_type to dynamically render fields
    const unitType = form.watch("unit_type")
    const selectedProjectId = form.watch("project_id")

    React.useEffect(() => {
        async function loadData() {
            const data = await getProjectsAndBlocks()
            setProjects(data)
        }
        loadData()
    }, [])

    React.useEffect(() => {
        if (selectedProjectId) {
            const project = projects.find(p => p.id === selectedProjectId)
            if (project) {
                const blocks = project.phases.flatMap((phase: any) => phase.blocks)
                setAvailableBlocks(blocks)
                // Reset block_id if not in new available blocks
                if (!blocks.find((b: any) => b.id === form.getValues("block_id"))) {
                    form.setValue("block_id", "")
                }
            }
        } else {
            setAvailableBlocks([])
        }
    }, [selectedProjectId, projects, form])

    async function onSubmit(values: z.infer<typeof unitFormSchema>) {
        setIsSubmitting(true)
        try {
            const result = await createInventory(values)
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

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader />

            <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Add New Unit</h1>
                        <p className="text-muted-foreground mt-1">Create a single inventory item for a specific project and block.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" onClick={() => window.history.back()}>
                            Cancel
                        </Button>
                        <Button
                            onClick={form.handleSubmit(onSubmit)}
                            className="bg-primary hover:bg-primary/90"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                            ) : (
                                <><Save className="h-4 w-4 mr-2" /> Add Inventory</>
                            )}
                        </Button>
                    </div>
                </div>

                <Form {...form}>
                    <form className="space-y-8">
                        {/* Project & Basic Info */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Hash className="h-5 w-5 text-primary" />
                                    Primary Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="project_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Project</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select project" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {projects.map((p) => (
                                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="block_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Block / Sector</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select block" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {availableBlocks.map((b) => (
                                                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                                    ))}
                                                    {availableBlocks.length === 0 && (
                                                        <SelectItem value="none" disabled>No blocks available</SelectItem>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="unit_no"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Unit Number</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. A-125 or P-12" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="unit_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Unit Category</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="plot">Plot (On Ground)</SelectItem>
                                                    <SelectItem value="file">File (Unallotted)</SelectItem>
                                                    <SelectItem value="flat">Apartment / Flat</SelectItem>
                                                    <SelectItem value="commercial">Commercial Unit</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Type Specific Fields */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Info className="h-5 w-5 text-primary" />
                                    {unitType.toUpperCase()} Specifications
                                </CardTitle>
                                <CardDescription>Enter details specific to this inventory type.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                {unitType === "plot" && (
                                    <>
                                        <FormField
                                            control={form.control}
                                            name="plot_size_sq_yards"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Plot Size (Sq. Yards)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="plot_type"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Plot Category</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Category" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="residential">Residential</SelectItem>
                                                            <SelectItem value="commercial">Commercial</SelectItem>
                                                            <SelectItem value="industrial">Industrial</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />
                                    </>
                                )}

                                {unitType === "file" && (
                                    <>
                                        <FormField
                                            control={form.control}
                                            name="file_type"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>File Type</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Type" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="booking">Booking File</SelectItem>
                                                            <SelectItem value="allocation">Allocation File</SelectItem>
                                                            <SelectItem value="open">Open File</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="file_status"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Current Status</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Status" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="provisional">Provisional</SelectItem>
                                                            <SelectItem value="balloted">Balloted</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />
                                    </>
                                )}

                                {unitType === "flat" && (
                                    <>
                                        <FormField
                                            control={form.control}
                                            name="bedroom_count"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Bedrooms</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="floor_no"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Floor Level</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g. 5th Floor" {...field} />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />
                                    </>
                                )}

                                {unitType === "commercial" && (
                                    <FormField
                                        control={form.control}
                                        name="frontage_ft"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Frontage (Feet)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                )}

                                <FormField
                                    control={form.control}
                                    name="gross_area_sqft"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Gross Area (Sq. Ft)</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Pricing Info */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    Pricing & Terms
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="base_price"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Base Selling Price (PKR)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0" className="font-mono text-primary font-bold" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </form>
                </Form>
            </main>
        </div>
    )
}
