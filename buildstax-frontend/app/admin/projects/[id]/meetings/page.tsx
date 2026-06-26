"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Calendar, Clock, Video, MoreHorizontal, FileText, Trash, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectService } from "@/services/projectService";
import { MeetingDialog } from "@/components/admin/MeetingDialog";
import { toast } from "sonner";
import { Meeting, Project } from "@/types";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from "@/components/ui/card";

export default function ProjectMeetingsPage() {
    const params = useParams();
    const router = useRouter();
    const projectId = params.id as string;

    const [project, setProject] = useState<Project | null>(null);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

    const fetchProjectAndMeetings = async () => {
        setIsLoading(true);
        try {
            const data = await projectService.getProjectById(projectId);
            setProject(data);
            setMeetings(data.meetings || []);
        } catch (error) {
            console.error("Failed to load project", error);
            toast.error("Failed to load project details");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchProjectAndMeetings();
        }
    }, [projectId]);

    const handleCreate = () => {
        setEditingMeeting(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (meeting: Meeting) => {
        setEditingMeeting(meeting);
        setIsDialogOpen(true);
    };

    // Confirmation Dialog State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [meetingToDelete, setMeetingToDelete] = useState<string | null>(null);

    const confirmDelete = (meetingId: string) => {
        setMeetingToDelete(meetingId);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!meetingToDelete) return;

        try {
            await projectService.deleteMeeting(projectId, meetingToDelete);
            toast.success("Meeting deleted");
            fetchProjectAndMeetings();
        } catch (error) {
            toast.error("Failed to delete meeting");
        } finally {
            setIsDeleteModalOpen(false);
            setMeetingToDelete(null);
        }
    };

    const handleStatusChange = async (meetingId: string, status: "Upcoming" | "Rescheduled" | "Completed") => {
        try {
            await projectService.updateMeeting(projectId, meetingId, { status } as any);
            toast.success("Meeting status updated");
            fetchProjectAndMeetings();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Upcoming": return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100";
            case "Rescheduled": return "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100";
            case "Completed": return "bg-green-50 text-green-700 border-green-200 hover:bg-green-100";
            default: return "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100";
        }
    };

    const upcomingMeetings = meetings.filter(m => m.status !== 'Completed').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const pastMeetings = meetings.filter(m => m.status === 'Completed').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Loading meetings...</div>;
    }

    if (!project) {
        return <div className="p-8 text-center text-red-500">Project not found</div>;
    }

    return (
        <div className="space-y-8 container mx-auto py-6 max-w-5xl">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-5 h-5 text-gray-500" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Project Meetings</h1>
                    <p className="text-gray-500">Manage meetings for {project.name}</p>
                </div>
                <div className="ml-auto">
                    <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="w-4 h-4 mr-2" /> Schedule Meeting
                    </Button>
                </div>
            </div>

            <div className="grid gap-8">
                {/* Upcoming Meetings Section */}
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-600" />
                        Upcoming & Rescheduled
                    </h2>

                    {upcomingMeetings.length === 0 ? (
                        <div className="text-gray-500 italic bg-gray-50 p-8 rounded-lg text-center border border-dashed border-gray-200">
                            No upcoming meetings scheduled.
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {upcomingMeetings.map((meeting) => (
                                <Card key={meeting._id} className="overflow-hidden border-l-4 border-l-blue-500 shadow-sm hover:shadow transition-shadow">
                                    <CardContent className="p-0">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-3">
                                                    <h3 className="font-semibold text-gray-900">{meeting.topic}</h3>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Badge variant="outline" className={cn("text-xs font-normal cursor-pointer hover:opacity-80", getStatusColor(meeting.status))}>
                                                                {meeting.status}
                                                            </Badge>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(meeting._id, "Upcoming")}>Upcoming</DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(meeting._id, "Rescheduled")}>Rescheduled</DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(meeting._id, "Completed")}>Completed</DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 pt-1">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        {new Date(meeting.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="w-4 h-4" />
                                                        {meeting.time}
                                                    </div>
                                                    {meeting.link && (
                                                        <a href={meeting.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline">
                                                            <Video className="w-4 h-4" />
                                                            Join Meeting
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-start sm:self-center">
                                                <Button variant="ghost" size="sm" onClick={() => handleEdit(meeting)}>
                                                    <Pencil className="w-4 h-4 mr-2" />
                                                    Edit
                                                </Button>
                                                <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => confirmDelete(meeting._id)}>
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Past Meetings Section */}
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-gray-600" />
                        Past Meetings
                    </h2>

                    {pastMeetings.length === 0 ? (
                        <div className="text-gray-500 italic bg-gray-50 p-8 rounded-lg text-center border border-dashed border-gray-200">
                            No past meetings recorded.
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {pastMeetings.map((meeting) => (
                                <Card key={meeting._id} className="bg-gray-50/50 border-gray-200">
                                    <CardContent className="p-5">
                                        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
                                            <div>
                                                <h3 className="font-medium text-gray-900 flex items-center gap-2">
                                                    {meeting.topic}
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Badge variant="secondary" className="bg-gray-200 text-gray-700 font-normal text-xs cursor-pointer hover:bg-gray-300">
                                                                {meeting.status}
                                                            </Badge>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(meeting._id, "Upcoming")}>Upcoming</DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(meeting._id, "Rescheduled")}>Rescheduled</DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(meeting._id, "Completed")}>Completed</DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </h3>
                                                <div className="text-sm text-gray-500 mt-1">
                                                    {new Date(meeting.date).toLocaleDateString()} at {meeting.time}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button variant="outline" size="sm" onClick={() => handleEdit(meeting)}>
                                                    View/Edit Notes
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-gray-300 cursor-not-allowed"
                                                    disabled
                                                    title="Completed meetings cannot be deleted"
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        {meeting.notes && (
                                            <div className="bg-white p-4 rounded border border-gray-200 text-sm text-gray-700 whitespace-pre-wrap">
                                                <span className="font-semibold block mb-1 text-gray-900">Notes:</span>
                                                {meeting.notes}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <MeetingDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                projectId={projectId}
                meeting={editingMeeting}
                onSuccess={fetchProjectAndMeetings}
            />

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Meeting"
                description="Are you sure you want to delete this meeting? This action cannot be undone."
                confirmText="Delete Meeting"
                variant="destructive"
            />
        </div>
    );
}
