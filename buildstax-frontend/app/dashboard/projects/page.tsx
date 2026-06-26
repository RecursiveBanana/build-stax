"use client";

import { Search, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { useQuery } from "@tanstack/react-query";
import { projectService } from "@/services/projectService";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectsPage() {
    const { data: projects, isLoading, isError } = useQuery({
        queryKey: ['projects'],
        queryFn: projectService.getAllProjects
    });

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Projects</h1>
                    <p className="text-gray-500">Track progress on all your projects.</p>
                </div>
                {/* Optional: Add Create Project Button if needed */}
                {/* <Button asChild>
                    <Link href="/dashboard/projects/new">
                        <Plus className="w-4 h-4 mr-2" /> New Project
                    </Link>
                </Button> */}
            </div>

            {/* Optional Search - Logic to be implemented */}
            {/* <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input placeholder="Search projects..." className="pl-10" />
            </div> */}

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-[300px] w-full rounded-xl" />
                    ))}
                </div>
            ) : isError ? (
                <div className="text-center text-red-500 py-10">
                    Failed to load projects. Please try again later.
                </div>
            ) : projects?.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <h3 className="text-lg font-medium text-gray-900">Not have done any projects yet</h3>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects?.map((project) => (
                        <ProjectCard
                            key={project._id}
                            projectId={project._id}
                            title={project.name}
                            description={project.description || "No description provided"}
                            status={project.status as any}
                            progress={project.progress}
                            nextStep={project.nextStep || "Not defined"}
                            dueDate={new Date(project.deadline).toLocaleDateString()}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
