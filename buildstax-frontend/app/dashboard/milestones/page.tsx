"use client";

import { useState } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { milestoneService } from "@/services/milestoneService";
import { projectService } from "@/services/projectService";
import { MilestoneItem } from "@/components/dashboard/MilestoneItem";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MilestonesPage() {
    const [selectedProject, setSelectedProject] = useState<string>("all");
    const [selectedStatus, setSelectedStatus] = useState<string>("all");
    // Fetch Projects
    const { data: projects, isLoading: isLoadingProjects } = useQuery({
        queryKey: ['projects'],
        queryFn: projectService.getAllProjects
    });

    // Fetch Milestones for each project
    const milestoneQueries = useQueries({
        queries: (projects || []).map((project) => ({
            queryKey: ['milestones', project._id],
            queryFn: () => milestoneService.getMilestones(project._id, project.type),
            enabled: !!project._id
        }))
    });

    const isLoadingMilestones = milestoneQueries.some(q => q.isLoading);
    const isLoading = isLoadingProjects || isLoadingMilestones;

    if (isLoading) {
        return (
            <div className="space-y-8">
                <Skeleton className="h-10 w-1/3 mb-4" />
                <div className="space-y-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="space-y-4">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-40 w-full" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Combine projects with their milestones
    const milestonesByProject = projects?.map((project, index) => {
        const query = milestoneQueries[index];
        const milestones = query.data || [];
        return {
            ...project,
            milestones: milestones
        };
    }).filter(p => p.milestones.length > 0) || [];

    // Filter Logic
    const filteredMilestones = milestonesByProject
        .filter(p => selectedProject === "all" || p._id === selectedProject)
        .map(project => ({
            ...project,
            milestones: project.milestones.filter(m =>
                selectedStatus === "all" || m.status === selectedStatus
            )
        }))
        .filter(p => p.milestones.length > 0);

    if (!milestonesByProject.length) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Milestones & Approvals</h1>
                    <p className="text-gray-500">Review deliverables and approve completed milestones.</p>
                </div>
                <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <AlertCircle className="h-10 w-10 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No milestones found</h3>
                    <p className="text-gray-500 text-center max-w-sm mt-2">
                        Milestones will appear here once they are added to your projects via the Admin Panel.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Milestones & Approvals</h1>
                    <p className="text-gray-500">Review deliverables and approve completed milestones.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="w-full sm:w-[200px]">
                        <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by Project" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Projects</SelectItem>
                                {projects?.map((project) => (
                                    <SelectItem key={project._id} value={project._id}>
                                        {project.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-full sm:w-[180px]">
                        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="In Progress">In Progress</SelectItem>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Project Groups */}
            <div className="space-y-12">
                {filteredMilestones.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-500 font-medium">No milestones match your filters.</p>
                        <button
                            onClick={() => { setSelectedProject('all'); setSelectedStatus('all') }}
                            className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Clear all filters
                        </button>
                    </div>
                ) : (
                    filteredMilestones.map((project) => (
                        <div key={project._id} className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">{project.name}</h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {project.milestones.filter(m => m.status === 'Completed').length} of {project.milestones.length} milestones completed
                                    </p>
                                </div>
                                <Badge variant="secondary" className="bg-blue-50 text-blue-600 font-normal">
                                    {project.status}
                                </Badge>
                            </div>

                            <div className="space-y-4">
                                {project.milestones.map((milestone) => (
                                    <MilestoneItem
                                        key={milestone._id}
                                        title={milestone.title}
                                        dueDate={milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : 'No due date'}
                                        approvalDate={milestone.approvalDate ? new Date(milestone.approvalDate).toLocaleDateString() : undefined}
                                        status={milestone.status as any}
                                        progress={milestone.progress || 0}
                                        defaultOpen={milestone.status === 'In Progress'}
                                        deliverables={milestone.deliverables?.map(d => ({
                                            name: d.name,
                                            status: d.status as any
                                        }))}
                                    />
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

