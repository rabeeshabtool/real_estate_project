"use client"

import * as React from "react"
import {
    Plus,
    Building2,
    CheckCircle2,
    X,
    Loader2,
    AlertCircle,
    Hexagon,
    Target,
    Layers
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { createBuilder } from "./actions"

export function CreateBuilderDialog() {
    const [isOpen, setIsOpen] = React.useState(false)
    const [isLoading, setIsLoading] = React.useState(false)
    const [formData, setFormData] = React.useState({
        name: "",
        type: "REAL_ESTATE_DEVELOPER",
        projectLimit: 1,
        regNumber: ""
    })

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setIsLoading(true)

        try {
            const result = await createBuilder(formData)
            if (result.success) {
                setIsOpen(false)
                // In a real app, you'd trigger a refresh or toast
                window.location.reload()
            } else {
                alert(`Error: ${result.error}`)
            }
        } catch (error) {
            console.error(error)
            alert("Unexpected error occurred")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-12 px-8 rounded-xl shadow-xl shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                    <Plus className="h-5 w-5" /> Provision New Entity
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-slate-950 border-white/10 text-white shadow-2xl p-0 overflow-hidden">
                <form onSubmit={handleSubmit}>
                    <div className="p-8 space-y-8">
                        <DialogHeader>
                            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4">
                                <Hexagon className="h-6 w-6 text-indigo-400" />
                            </div>
                            <DialogTitle className="text-3xl font-black tracking-tighter">Provision Entity</DialogTitle>
                            <DialogDescription className="text-slate-500 font-medium">
                                Configure a new isolated builder instance on the platform.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                    <Target className="h-3 w-3" /> Entity Name
                                </label>
                                <Input
                                    className="bg-white/5 border-white/10 h-12 rounded-xl focus:bg-white/10"
                                    placeholder="e.g. Skyline Developments"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                        <Layers className="h-3 w-3" /> Business Type
                                    </label>
                                    <Select
                                        value={formData.type}
                                        onValueChange={v => setFormData({ ...formData, type: v })}
                                    >
                                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl focus:bg-white/10">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                                            <SelectItem value="REAL_ESTATE_DEVELOPER">Developer</SelectItem>
                                            <SelectItem value="HOUSING_SOCIETY">Housing Society</SelectItem>
                                            <SelectItem value="CONSTRUCTION_FIRM">Construction</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Project Limit</label>
                                    <Input
                                        type="number"
                                        className="bg-white/5 border-white/10 h-12 rounded-xl focus:bg-white/10"
                                        min={1}
                                        required
                                        value={formData.projectLimit}
                                        onChange={e => setFormData({ ...formData, projectLimit: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 leading-tight">Registration Number (Optional)</label>
                                <Input
                                    className="bg-white/5 border-white/10 h-12 rounded-xl focus:bg-white/10"
                                    placeholder="REG-2024-XXX"
                                    value={formData.regNumber}
                                    onChange={e => setFormData({ ...formData, regNumber: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="bg-white/2 p-8 border-t border-white/5">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setIsOpen(false)}
                            className="h-12 px-6 rounded-xl hover:bg-white/5 text-slate-400"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-12 px-8 rounded-xl shadow-xl shadow-indigo-600/20 w-32"
                        >
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Provision"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
