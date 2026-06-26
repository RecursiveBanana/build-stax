import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import axios from "axios";
import { toast } from "sonner";
import Cookies from "js-cookie";

interface TaskDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
    milestoneId: string; // Parent milestone ID
    onSuccess: () => void;
    task?: any; // For editing
}

export function TaskDialog({ open, onOpenChange, projectId, milestoneId, onSuccess, task }: TaskDialogProps) {
    const [isLoading, setIsLoading] = useState(false);

    const [name, setName] = useState(task?.name || "");
    const [assignee, setAssignee] = useState(task?.assignee || "");
    const [isCompleted, setIsCompleted] = useState(task?.status === "Completed");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const token = Cookies.get("token");
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };

            const payload = {
                project: projectId,
                milestone: milestoneId,
                name,
                isMilestone: false,
                status: isCompleted ? "Completed" : "Pending", // Simplification for tasks
                assignee,
            };

            if (task) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/tasks/${task._id}`, payload, config);
                toast.success("Task updated");
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/tasks`, payload, config);
                toast.success("Task added");
            }
            onSuccess();
            onOpenChange(false);
            // Reset
            setName("");
            setAssignee("");
            setIsCompleted(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to save task");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{task ? "Edit Task" : "Add Task"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Task Description</Label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Design DB Schema" />
                    </div>

                    <div className="space-y-2">
                        <Label>Assignee</Label>
                        <Input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Name of person" />
                    </div>

                    <div className="flex items-center space-x-2 pt-2">
                        <Checkbox id="completed" checked={isCompleted} onCheckedChange={(c) => setIsCompleted(c as boolean)} />
                        <Label htmlFor="completed">Mark as Completed</Label>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>{isLoading ? "Saving..." : "Save Task"}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
