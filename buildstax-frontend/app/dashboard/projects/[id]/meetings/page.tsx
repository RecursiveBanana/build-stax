"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Video, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";
import { Meeting, Project } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
} from "@/components/ui/card";

export default function ClientProjectMeetingsPage() {
    const params = useParams();
    const router = useRouter();
    const projectId = params.id as string;

    const [project, setProject] = useState<Project | null>(null);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [isLoading, setIsLoading] = useState(true);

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
                    <p className="text-gray-500">Scheduled meetings for {project.name}</p>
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
                                                    <Badge variant="outline" className={`text-xs font-normal ${getStatusColor(meeting.status)}`}>
                                                        {meeting.status}
                                                    </Badge>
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
                                                    <Badge variant="secondary" className="bg-gray-200 text-gray-700 font-normal text-xs hover:bg-gray-300">
                                                        {meeting.status}
                                                    </Badge>
                                                </h3>
                                                <div className="text-sm text-gray-500 mt-1">
                                                    {new Date(meeting.date).toLocaleDateString()} at {meeting.time}
                                                </div>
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
        </div>
    );
}
