"use client";

import { Folder, TrendingUp, CreditCard, Bell, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";


import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
    const { data: dashboardData, isLoading } = useQuery({
        queryKey: ['dashboardStats'],
        queryFn: dashboardService.getStats
    });

    if (isLoading) {
        return (
            <div className="space-y-8">
                <Skeleton className="h-10 w-1/3" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <Skeleton className="h-8 w-1/4" />
                        <Skeleton className="h-64 rounded-xl" />
                    </div>
                    <div className="space-y-6">
                        <Skeleton className="h-64 rounded-xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (!dashboardData) return null;

    const { stats, activeProjects, recentActivity } = dashboardData;

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Welcome back! Here's an overview of your projects.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    label="Active Projects"
                    value={stats.activeProjects.toString()}
                    subValue="currently in progress"
                    icon={Folder}
                    highlight
                />
                <StatCard
                    label="Milestones Completed"
                    value={stats.completedMilestones.toString()}
                    subValue="total completed"
                    icon={TrendingUp} // Changed icon logic slightly
                    highlight
                />
                <StatCard
                    label="Active Budget"
                    value={`₹${stats.totalBudget.toLocaleString()}`}
                    subValue="invested in active projects"
                    icon={CreditCard}
                    highlight={false}
                />
                {/* 
                  Note: 'Notifications' is hard to derive without a notification system. 
                  Maybe replace with 'Active Clients' for Admin or hide for Client?
                  For now, let's keep it static or remove. Let's show Active Users if count > 0 (Admin view)
                */}
                <StatCard
                    label={stats.activeUsers > 0 ? "Active Clients" : "Notifications"}
                    value={stats.activeUsers > 0 ? stats.activeUsers.toString() : "0"}
                    subValue={stats.activeUsers > 0 ? "using the platform" : "unread"}
                    icon={Bell}
                    highlight={false}
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active Projects Column */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">Active Projects</h2>
                        <Button variant="ghost" className="text-sm text-slate-500 hover:text-slate-900" asChild>
                            <Link href="/dashboard/projects">
                                View All <ArrowRight className="w-4 h-4 ml-1" />
                            </Link>
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {activeProjects.length === 0 ? (
                            <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500">
                                No active projects found.
                            </div>
                        ) : (
                            activeProjects.map((project) => (
                                <ProjectCard
                                    key={project._id}
                                    projectId={project._id}
                                    title={project.name}
                                    description={project.description || "No description"}
                                    status={project.status as any}
                                    progress={project.progress || 0}
                                    nextStep={project.nextStep || "None"}
                                    dueDate={project.deadline ? new Date(project.deadline).toLocaleDateString() : "No Date"}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Activity Column */}
                <div className="lg:pt-[52px]"> {/* Align with cards */}
                    <RecentActivity
                        updates={recentActivity.map(act => ({
                            id: act.id,
                            title: act.title,
                            description: act.description,
                            date: new Date(act.date).toLocaleDateString()
                        }))}
                        deadlines={[]} // We can implement upcoming deadlines fetch later
                    />
                </div>
            </div>
        </div>
    );
}
