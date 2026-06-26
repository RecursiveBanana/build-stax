import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Meeting } from "@/types";

interface MeetingDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
    meeting?: Meeting | null;
    onSuccess: () => void;
}

export function MeetingDialog({
    open,
    onOpenChange,
    projectId,
    meeting,
    onSuccess,
}: MeetingDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        topic: "",
        date: "",
        time: "",
        link: "",
        status: "Upcoming",
        notes: "",
    });

    useEffect(() => {
        if (meeting) {
            setFormData({
                topic: meeting.topic,
                date: meeting.date ? new Date(meeting.date).toISOString().split('T')[0] : "",
                time: meeting.time,
                link: meeting.link || "",
                status: meeting.status,
                notes: meeting.notes || "",
            });
        } else {
            setFormData({
                topic: "",
                date: "",
                time: "",
                link: "",
                status: "Upcoming",
                notes: "",
            });
        }
    }, [meeting, open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const dataToSubmit = {
                ...formData,
                date: new Date(formData.date),
            };

            if (meeting) {
                await projectService.updateMeeting(projectId, meeting._id, dataToSubmit as any);
                toast.success("Meeting updated successfully");
            } else {
                await projectService.addMeeting(projectId, dataToSubmit as any);
                toast.success("Meeting scheduled successfully");
            }
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            console.error(error);
            toast.error("Failed to save meeting");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{meeting ? "Edit Meeting" : "Schedule Meeting"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="topic">Topic</Label>
                        <Input
                            id="topic"
                            value={formData.topic}
                            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                            placeholder="e.g. Sprint Review"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="date">Date</Label>
                            <Input
                                id="date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="time">Time</Label>
                            <Input
                                id="time"
                                type="time"
                                value={formData.time}
                                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="link">Meeting Link</Label>
                        <Input
                            id="link"
                            value={formData.link}
                            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                            placeholder="e.g. Google Meet link"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select
                            value={formData.status}
                            onValueChange={(value) => setFormData({ ...formData, status: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Upcoming">Upcoming</SelectItem>
                                <SelectItem value="Rescheduled">Rescheduled</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {formData.status === "Completed" && (
                        <div className="space-y-2">
                            <Label htmlFor="notes">Meeting Notes</Label>
                            <Textarea
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Summary, action items, etc."
                                className="min-h-[100px]"
                            />
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Spinner size="sm" className="mr-2" />}
                            {meeting ? "Update Meeting" : "Schedule Meeting"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
