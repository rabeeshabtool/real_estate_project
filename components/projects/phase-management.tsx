"use client"

import * as React from "react"
import { Plus, Trash2, Layers, Grid3X3, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { addPhase, addBlock, deletePhase, deleteBlock } from "@/app/projects/[id]/actions"
import { Badge } from "@/components/ui/badge"

interface PhaseManagementProps {
    projectId: string
    phases: any[]
}

export function PhaseManagement({ projectId, phases }: PhaseManagementProps) {
    const [newPhaseName, setNewPhaseName] = React.useState("")
    const [newBlockNames, setNewBlockNames] = React.useState<Record<string, string>>({})
    const [isSubmitting, setIsSubmitting] = React.useState<string | null>(null)

    const handleAddPhase = async () => {
        if (!newPhaseName.trim()) return
        setIsSubmitting("phase")
        const res = await addPhase(projectId, newPhaseName)
        if (res.success) setNewPhaseName("")
        else alert(res.error)
        setIsSubmitting(null)
    }

    const handleAddBlock = async (phaseId: string) => {
        const name = newBlockNames[phaseId]
        if (!name || !name.trim()) return
        setIsSubmitting(`block-${phaseId}`)
        const res = await addBlock(phaseId, projectId, name)
        if (res.success) {
            setNewBlockNames(prev => ({ ...prev, [phaseId]: "" }))
        } else alert(res.error)
        setIsSubmitting(null)
    }

    return (
        <div className="space-y-8">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Layers className="h-5 w-5 text-primary" />
                        Infrastructure Hierarchy
                    </CardTitle>
                    <CardDescription>Define phases and blocks to organize your inventory.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Add Phase Form */}
                    <div className="flex items-center gap-3">
                        <Input
                            placeholder="New Phase Name (e.g. Phase 1)"
                            value={newPhaseName}
                            onChange={(e) => setNewPhaseName(e.target.value)}
                            className="bg-muted/30 border-none h-11"
                        />
                        <Button
                            onClick={handleAddPhase}
                            disabled={isSubmitting === "phase"}
                            className="h-11 px-6"
                        >
                            {isSubmitting === "phase" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4 mr-2" /> Add Phase</>}
                        </Button>
                    </div>

                    <div className="grid gap-6">
                        {phases.map((phase) => (
                            <div key={phase.id} className="p-6 rounded-2xl bg-muted/20 border border-border/50 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                            <Layers className="h-4 w-4 text-primary" />
                                        </div>
                                        <h3 className="text-lg font-bold">{phase.name}</h3>
                                        <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-tighter bg-background">
                                            {phase.blocks.length} Blocks
                                        </Badge>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-destructive"
                                        onClick={() => deletePhase(phase.id, projectId)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>

                                {/* Blocks Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {phase.blocks.map((block: any) => (
                                        <div key={block.id} className="flex items-center justify-between p-3 rounded-xl bg-background border border-border/50 group shadow-sm">
                                            <div className="flex items-center gap-2">
                                                <Grid3X3 className="h-3.5 w-3.5 text-muted-foreground" />
                                                <span className="text-sm font-medium">{block.name}</span>
                                                <span className="text-[10px] text-muted-foreground">({block._count?.inventory || 0} units)</span>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => deleteBlock(block.id, projectId)}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    ))}

                                    {/* Add Block Placeholder */}
                                    <div className="flex items-center gap-2">
                                        <Input
                                            placeholder="New Block..."
                                            className="h-9 text-xs bg-muted/20"
                                            value={newBlockNames[phase.id] || ""}
                                            onChange={(e) => setNewBlockNames(prev => ({ ...prev, [phase.id]: e.target.value }))}
                                        />
                                        <Button
                                            size="icon"
                                            variant="secondary"
                                            className="h-9 w-9 shrink-0"
                                            onClick={() => handleAddBlock(phase.id)}
                                            disabled={isSubmitting === `block-${phase.id}`}
                                        >
                                            {isSubmitting === `block-${phase.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
