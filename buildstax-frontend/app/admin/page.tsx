"use client";

import { FolderOpen, Users, CreditCard, CheckSquare, ArrowRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { formatDistanceToNow } from "date-fns";

export default function AdminDashboardPage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = Cookies.get("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/dashboard/stats`, config);
                setData(res.data);
            } catch (error) {
                console.error("Failed to fetch dashboard data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading || !data) {
        return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;
    }

    const { stats, activeProjects, recentActivity } = data;

    // Stats Widget Data Mapped
    const statCards = [
        {
            label: "Active Projects",
            value: stats.activeProjects,
            subValue: "Currently running",
            subColor: "text-green-600",
            icon: FolderOpen,
            iconBg: "bg-blue-50 text-blue-600"
        },
        {
            label: "Active Clients",
            value: stats.activeUsers,
            subValue: "Active accounts",
            subColor: "text-purple-600",
            icon: Users,
            iconBg: "bg-purple-50 text-purple-600"
        },
        {
            label: "Pending Revenue",
            value: `₹${stats.totalBudget?.toLocaleString('en-IN') ?? 0}`,
            subValue: "In active projects",
            subColor: "text-gray-500",
            icon: CreditCard,
            iconBg: "bg-green-50 text-green-600"
        },
        {
            label: "Milestones Completed",
            value: stats.completedMilestones,
            subValue: "All time",
            subColor: "text-indigo-600",
            icon: CheckSquare,
            iconBg: "bg-indigo-50 text-indigo-600"
        },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-500">Welcome back! Here's what's happening with your projects.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <div key={index} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <div className="text-sm text-gray-500 font-medium mb-1">{stat.label}</div>
                                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                            </div>
                            <div className={`p-3 rounded-lg ${stat.iconBg}`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                        </div>
                        <div className={`text-sm font-medium ${stat.subColor}`}>{stat.subValue}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active Projects List */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900">Active Projects</h2>
                        <Button variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-sm font-medium">
                            View all <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>

                    <div className="space-y-6">
                        {activeProjects.map((project: any, index: number) => (
                            <div key={index} className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0 last:py-0">
                                <div className="min-w-0 flex-1 mr-6">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="font-semibold text-gray-900 truncate">{project.name}</h3>
                                        <Badge variant="secondary" className={`
                                            ${project.status === 'In Progress' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' :
                                                project.status === 'In Review' ? 'bg-orange-50 text-orange-700 hover:bg-orange-100' :
                                                    'bg-gray-100 text-gray-600 hover:bg-gray-200'} font-normal text-xs`}>
                                            {project.status}
                                        </Badge>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        {project.client?.name} • {project.type}
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="w-32 hidden md:block">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-gray-500">Progress</span>
                                            <span className="font-medium text-gray-700">{project.progress || 0}%</span>
                                        </div>
                                        <Progress value={project.progress || 0} className="h-1.5" />
                                    </div>
                                    <div className="text-sm text-gray-500 whitespace-nowrap hidden sm:block">
                                        {new Date(project.deadline).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-gray-900 mb-6">Recent Activity</h2>
                    <div className="space-y-8 sticky top-6">
                        {recentActivity.map((activity: any, index: number) => (
                            <div key={index} className="relative pl-6 border-l border-gray-100 last:border-0">
                                <span className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full ${activity.type === 'project' ? 'bg-blue-500' : 'bg-green-500'} ring-4 ring-white`} />
                                <div className="mb-1 text-sm font-semibold text-gray-900">{activity.title}</div>
                                <div className="text-xs text-gray-500 mb-1">{activity.desc}</div>
                                <div className="text-xs text-gray-400">
                                    {formatDistanceToNow(new Date(activity.date), { addSuffix: true })}
                                </div>
                            </div>
                        ))}
                        {recentActivity.length === 0 && (
                            <div className="text-center text-gray-500 py-4 text-sm">No recent activity</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
