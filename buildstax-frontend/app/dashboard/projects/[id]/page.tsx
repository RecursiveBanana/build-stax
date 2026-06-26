"use client";

import { MessageSquare, FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MilestoneItem } from "@/components/dashboard/MilestoneItem";
import { useQuery } from "@tanstack/react-query";
import { projectService } from "@/services/projectService";
import { milestoneService } from "@/services/milestoneService";
import { ProjectDocumentsDialog } from "@/components/dashboard/ProjectDocumentsDialog";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectDetailsPage() {
    const params = useParams();
    const projectId = params.id as string;
    const [isDocumentsOpen, setIsDocumentsOpen] = useState(false);

    const { data: project, isLoading, isError } = useQuery({
        queryKey: ['project', projectId],
        queryFn: () => projectService.getProjectById(projectId),
        enabled: !!projectId
    });

    if (isLoading) {
        return <div className="space-y-8">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-20 w-full" />
        </div>;
    }

    if (isError || !project) {
        return <div className="text-center py-20 text-red-500">Project not found or failed to load.</div>;
    }

    return (
        <div className="space-y-8">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
                <Link href="/dashboard/projects" className="hover:text-gray-900">Projects</Link>
                <span>&gt;</span>
                <span className="text-gray-900">{project.name}</span>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                        <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs font-medium">{project.status}</span>
                    </div>
                    <p className="text-gray-500">{project.description || "No description available."}</p>
                </div>
                <div className="flex gap-3">
                    <Link href={`/dashboard/projects/${projectId}/meetings`}>
                        <Button variant="outline" className="gap-2">
                            <MessageSquare className="w-4 h-4" /> View Meetings
                        </Button>
                    </Link>
                    <Button variant="outline" className="gap-2" onClick={() => setIsDocumentsOpen(true)}>
                        <FileText className="w-4 h-4" /> View Documents
                    </Button>
                </div>
            </div>

            <ProjectDocumentsDialog
                open={isDocumentsOpen}
                onOpenChange={setIsDocumentsOpen}
                documents={project.documents || []}
                projectName={project.name}
            />

            {/* Overall Progress */}
            <div className="bg-white rounded-xl border border-gray-100 p-8">
                <div className="flex justify-between items-end mb-4">
                    <div>
                        <span className="text-sm text-gray-500 block mb-1">Overall Progress</span>
                        <span className="text-4xl font-bold text-gray-900">{project.progress}%</span>
                    </div>
                    <div className="text-right">
                        <span className="text-xs text-gray-500 block mb-1">Deadline</span>
                        <span className="text-gray-900 font-medium">
                            {new Date(project.deadline).toLocaleDateString()}
                        </span>
                    </div>
                </div>
                <Progress value={project.progress} className="h-3 bg-gray-100" />
            </div>

            {/* Milestones - Placeholder for now as API doesn't return milestones yet */}
            {/* Milestones */}
            {/* Note: In a real scenario, milestones should be fetched from a sub-collection or separate endpoint */}
            <div>
                <h2 className="text-lg font-bold text-gray-900 mb-6">Milestones</h2>

                <MilestonesList projectId={projectId} projectType={project.type} />
            </div>
        </div>
    );
}

function MilestonesList({ projectId, projectType }: { projectId: string, projectType?: string }) {
    const { data: milestones, isLoading } = useQuery({
        queryKey: ['milestones', projectId],
        queryFn: () => milestoneService.getMilestones(projectId, projectType)
    });

    if (isLoading) {
        return <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>;
    }

    if (!milestones || milestones.length === 0) {
        return (
            <div className="p-8 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
                <p className="text-gray-500">No milestones yet for this project.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {milestones.map((milestone) => (
                <MilestoneItem
                    key={milestone._id}
                    title={milestone.title}
                    dueDate={milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : "No due date"}
                    approvalDate={milestone.approvalDate ? new Date(milestone.approvalDate).toLocaleDateString() : undefined}
                    status={milestone.status as any}
                    progress={milestone.progress || 0}
                    defaultOpen={milestone.status === 'In Progress'}
                    deliverables={milestone.deliverables?.map(d => ({ name: d.name, status: d.status as any }))}
                />
            ))}
        </div>
    );
}
