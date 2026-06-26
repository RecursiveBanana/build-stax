"use client";

import { Search, Plus, Calendar, CheckCircle2, Circle, Clock, ChevronDown, ChevronUp, MoreHorizontal, Upload, FileText, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState, useEffect } from "react";
import axios from "axios";
import { MilestoneDialog } from "@/components/admin/MilestoneDialog";
import { TaskDialog } from "@/components/admin/TaskDialog";
import Cookies from "js-cookie";

export default function AdminTasksPage() {
    const [projects, setProjects] = useState<any[]>([]);
    const [selectedProject, setSelectedProject] = useState<string | null>(null);
    const [milestones, setMilestones] = useState<any[]>([]);
    const [view, setView] = useState<"list" | "tasks">("list");

    const [isMilestoneDialogOpen, setIsMilestoneDialogOpen] = useState(false);

    // Fetch Projects
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const token = Cookies.get("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/projects`, config);
                // Filter out 'Research' type projects as requested
                const filteredProjects = res.data.filter((p: any) => p.type !== 'Research');
                setProjects(filteredProjects);
            } catch (error) {
                console.error("Failed to fetch projects");
            }
        };
        fetchProjects();
    }, []);

    // Fetch Tasks when project selected
    const fetchTasks = async (projectId: string) => {
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/tasks/project/${projectId}`, config);
            setMilestones(res.data);
        } catch (error) {
            console.error("Failed to fetch tasks");
        }
    };

    const handleViewTasks = (projectId: string) => {
        setSelectedProject(projectId);
        fetchTasks(projectId);
        setView("tasks");
    };

    const handleBackToProjects = () => {
        setView("list");
        setSelectedProject(null);
        setMilestones([]);
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        {view === "list" ? "Projects & Tasks" : `Tasks: ${projects.find(p => p._id === selectedProject)?.name || 'Project'}`}
                    </h1>
                    <p className="text-gray-500">
                        {view === "list" ? "Select a project to manage tasks." : "Manage milestones and tasks for this project."}
                    </p>
                </div>
                {view === "tasks" && (
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleBackToProjects}>
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects
                        </Button>
                        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setIsMilestoneDialogOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" /> Add Milestone
                        </Button>
                    </div>
                )}
            </div>

            {view === "list" ? (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50/50">
                                <TableHead>Project Name</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Progress</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.map((project) => (
                                <TableRow key={project._id} className="hover:bg-gray-50/50 transition-colors">
                                    <TableCell className="font-medium text-gray-900">
                                        {project.name}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="text-gray-900">{project.client?.name || "Unknown"}</span>
                                            <span className="text-xs text-gray-500">{project.client?.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="font-normal">
                                            {project.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="w-full max-w-[100px]">
                                            <div className="flex items-center justify-between text-xs mb-1 text-gray-500">
                                                <span>{project.progress}%</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-blue-600 rounded-full"
                                                    style={{ width: `${project.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                                            onClick={() => handleViewTasks(project._id)}
                                        >
                                            View Tasks <ArrowRight className="w-3 h-3 ml-2" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
                        {milestones.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 flex flex-col items-center">
                                <div className="bg-gray-50 p-4 rounded-full mb-3">
                                    <Clock className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">No Milestones Yet</h3>
                                <p className="text-sm max-w-sm mb-4">Start by creating a milestone to organize tasks for this project.</p>
                                <Button onClick={() => setIsMilestoneDialogOpen(true)}>
                                    <Plus className="w-4 h-4 mr-2" /> Create Milestone
                                </Button>
                            </div>
                        ) : (
                            milestones.map((milestone) => (
                                <MilestoneItem
                                    key={milestone._id}
                                    milestone={milestone}
                                    projectId={selectedProject!}
                                    onUpdate={() => fetchTasks(selectedProject!)}
                                />
                            ))
                        )}
                    </div>
                </div>
            )}

            <MilestoneDialog
                open={isMilestoneDialogOpen}
                onOpenChange={setIsMilestoneDialogOpen}
                projectId={selectedProject || ""}
                onSuccess={() => selectedProject && fetchTasks(selectedProject)}
            />
        </div>
    );
}

function MilestoneItem({ milestone, projectId, onUpdate }: { milestone: any, projectId: string, onUpdate: () => void }) {
    const [isOpen, setIsOpen] = useState(milestone.status === "In Progress" || milestone.status === "Pending");
    const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);

    // Calculate progress
    const completedTasks = milestone.tasks?.filter((t: any) => t.status === "Completed").length || 0;
    const totalTasks = milestone.tasks?.length || 0;

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="p-4 bg-white flex items-center justify-between group hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-4 flex-1">
                    <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="p-0 hover:bg-transparent text-gray-400">
                            {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
                        </Button>
                    </CollapsibleTrigger>

                    <div className={`p-2 rounded-full ${milestone.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                        {milestone.status === 'Completed' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                            <span className="font-semibold text-gray-900">{milestone.name}</span>
                            <Badge variant="secondary" className={`font-normal text-xs`}>
                                {milestone.status}
                            </Badge>
                        </div>
                        <div className="text-xs text-gray-500">
                            {completedTasks}/{totalTasks} tasks completed
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(milestone.dueDate).toLocaleDateString()}
                    </div>
                </div>
            </div>

            <CollapsibleContent>
                <div className="p-4 bg-gray-50/30 border-t border-gray-100 space-y-3">
                    {milestone.tasks && milestone.tasks.map((task: any) => (
                        <div key={task._id} className="flex items-center justify-between bg-white p-3 rounded-md border border-gray-100">
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    checked={task.status === "Completed"}
                                    onCheckedChange={async (checked) => {
                                        try {
                                            const token = Cookies.get("token");
                                            const config = { headers: { Authorization: `Bearer ${token}` } };
                                            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/tasks/${task._id}`, {
                                                status: checked ? "Completed" : "Pending"
                                            }, config);
                                            onUpdate();
                                        } catch (error) {
                                            console.error("Failed to update task status");
                                            // You might want to show a toast here
                                        }
                                    }}
                                />
                                <span className={`text-sm ${task.status === "Completed" ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}`}>
                                    {task.name}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6 bg-gray-100 text-gray-600">
                                    <AvatarFallback className="text-[10px]">{task.assigneeInitials || "??"}</AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-gray-500">{task.assignee}</span>
                            </div>
                        </div>
                    ))}

                    <div className="pt-2 flex items-center gap-3">
                        <Button
                            variant="outline"
                            size="sm"
                            className="bg-white hover:bg-gray-50 text-gray-600 border-dashed border-gray-300"
                            onClick={() => setIsTaskDialogOpen(true)}
                        >
                            <Plus className="w-4 h-4 mr-2" /> Add Task
                        </Button>
                    </div>
                </div>
            </CollapsibleContent>

            <TaskDialog
                open={isTaskDialogOpen}
                onOpenChange={setIsTaskDialogOpen}
                projectId={projectId}
                milestoneId={milestone._id}
                onSuccess={onUpdate}
            />
        </Collapsible>
    );
}
