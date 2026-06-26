import { CheckCircle2, Circle, Clock, Plus, Trash2, Edit2, X, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { researchService } from "@/services/researchService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Stage {
    _id?: string; // Make optional for backward compatibility if needed, but should be present
    name: string;
    status: string;
}

interface ResearchStagesProps {
    researchId: string;
    stages: Stage[];
    onUpdate: () => void;
}

export function ResearchStages({ researchId, stages, onUpdate }: ResearchStagesProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [newStageName, setNewStageName] = useState("");
    const [editingStageId, setEditingStageId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [deletingStageId, setDeletingStageId] = useState<string | null>(null);

    const handleStageClick = async (stage: Stage) => {
        if (editingStageId === stage._id) return; // Don't toggle status if editing

        // Logic: Pending -> Current -> Completed -> Pending
        let newStatus = "pending";
        if (stage.status === "pending") newStatus = "current";
        else if (stage.status === "current") newStatus = "completed";
        else if (stage.status === "completed") newStatus = "pending";

        try {
            if (stage._id) {
                await researchService.updateStage(researchId, stage._id, { status: newStatus });
            } else {
                // Fallback for legacy (if any) or just fail gracefully
                console.error("No stage ID found");
                return;
            }
            onUpdate();
        } catch (error) {
            toast.error("Failed to update stage status");
        }
    };

    const handleAddStage = async () => {
        if (!newStageName.trim()) return;
        try {
            await researchService.addStage(researchId, newStageName);
            setNewStageName("");
            setIsAdding(false);
            toast.success("Stage added");
            onUpdate();
        } catch (error) {
            toast.error("Failed to add stage");
        }
    };

    const startEditing = (e: React.MouseEvent, stage: Stage) => {
        e.stopPropagation();
        setEditingStageId(stage._id || null);
        setEditName(stage.name);
    };

    const saveEdit = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!editingStageId || !editName.trim()) return;

        try {
            await researchService.updateStage(researchId, editingStageId, { name: editName });
            setEditingStageId(null);
            toast.success("Stage renamed");
            onUpdate();
        } catch (error) {
            toast.error("Failed to rename stage");
        }
    };

    const cancelEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingStageId(null);
    };

    const confirmDelete = async () => {
        if (!deletingStageId) return;
        try {
            await researchService.deleteStage(researchId, deletingStageId);
            toast.success("Stage deleted");
            onUpdate();
        } catch (error) {
            toast.error("Failed to delete stage");
        } finally {
            setDeletingStageId(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stages.map((stage, idx) => (
                    <div
                        key={stage._id || idx}
                        onClick={() => handleStageClick(stage)}
                        className={cn(
                            "group relative flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200",
                            stage.status === 'completed' ? 'bg-green-50/50 border-green-200 hover:border-green-300 hover:bg-green-50' :
                                stage.status === 'current' ? 'bg-blue-50/50 border-blue-200 hover:border-blue-300 hover:bg-blue-50' :
                                    'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm'
                        )}
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                            {stage.status === 'completed' ? (
                                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                            ) : stage.status === 'current' ? (
                                <Clock className="w-5 h-5 text-blue-600 flex-shrink-0" />
                            ) : (
                                <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                            )}

                            {editingStageId === stage._id ? (
                                <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                    <Input
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                        className="h-7 text-sm px-2 w-[120px]"
                                        autoFocus
                                    />
                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600" onClick={saveEdit}>
                                        <Check className="w-4 h-4" />
                                    </Button>
                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-red-600" onClick={cancelEdit}>
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ) : (
                                <span className={cn(
                                    "text-sm font-medium truncate",
                                    stage.status === 'completed' ? 'text-green-900' :
                                        stage.status === 'current' ? 'text-blue-900' :
                                            'text-gray-500'
                                )}>
                                    {stage.name}
                                </span>
                            )}
                        </div>

                        {/* Actions (Only show if not editing) */}
                        {editingStageId !== stage._id && (
                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-gray-400 hover:text-blue-600"
                                    onClick={(e) => startEditing(e, stage)}
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-gray-400 hover:text-red-600"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDeletingStageId(stage._id || null);
                                    }}
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                            </div>
                        )}
                    </div>
                ))}

                {/* Add Stage Button/Form */}
                {isAdding ? (
                    <div className="flex items-center gap-2 p-3 rounded-lg border border-dashed border-blue-200 bg-blue-50/30">
                        <Input
                            placeholder="Stage Name"
                            value={newStageName}
                            onChange={(e) => setNewStageName(e.target.value)}
                            className="h-8 text-sm bg-white"
                            autoFocus
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddStage();
                                if (e.key === 'Escape') setIsAdding(false);
                            }}
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-blue-600" onClick={handleAddStage}>
                            <Check className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-500" onClick={() => setIsAdding(false)}>
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                ) : (
                    <Button
                        variant="outline"
                        className="h-auto p-3 border-dashed border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-600 justify-start"
                        onClick={() => setIsAdding(true)}
                    >
                        <Plus className="w-4 h-4 mr-2" /> Add Stage
                    </Button>
                )}
            </div>

            <AlertDialog open={!!deletingStageId} onOpenChange={(open) => !open && setDeletingStageId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete this research stage.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
