import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import axios from "axios";
import { toast } from "sonner";
import Cookies from "js-cookie";

interface MilestoneDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string; // The project this milestone belongs to
    onSuccess: () => void;
    milestone?: any; // For editing
}

export function MilestoneDialog({ open, onOpenChange, projectId, onSuccess, milestone }: MilestoneDialogProps) {
    const [isLoading, setIsLoading] = useState(false);

    const [name, setName] = useState(milestone?.name || "");
    const [status, setStatus] = useState(milestone?.status || "Pending");
    const [dueDate, setDueDate] = useState(milestone?.dueDate ? new Date(milestone.dueDate).toISOString().split('T')[0] : "");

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
                name,
                isMilestone: true,
                status,
                dueDate
            };

            if (milestone) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/tasks/${milestone._id}`, payload, config);
                toast.success("Milestone updated");
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/tasks`, payload, config);
                toast.success("Milestone created");
            }
            onSuccess();
            onOpenChange(false);
            // Reset form
            setName("");
            setDueDate("");
            setStatus("Pending");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to save milestone");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{milestone ? "Edit Milestone" : "Add Milestone"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Milestone Name</Label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Backend Implementation" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Pending">Pending</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="Completed">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Due Date</Label>
                            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>{isLoading ? "Saving..." : "Save Milestone"}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
