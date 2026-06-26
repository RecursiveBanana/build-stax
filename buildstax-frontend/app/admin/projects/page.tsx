"use client";

import { useState, useEffect } from "react";
import { Search, Plus, MoreHorizontal, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { projectService } from "@/services/projectService"; // Import projectService
import { ProjectDialog } from "@/components/admin/ProjectDialog";
import { toast } from "sonner";

export default function AdminProjectsPage() {
    const [projects, setProjects] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");

    // Dialog State
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<any>(null);

    // Confirmation Dialog State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

    const fetchProjects = async () => {
        setIsLoading(true);
        try {
            const data = await projectService.getAllProjects();
            setProjects(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Failed to fetch projects");
            toast.error("Failed to load projects");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const confirmDelete = (id: string) => {
        setProjectToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!projectToDelete) return;

        try {
            await projectService.deleteProject(projectToDelete);
            toast.success("Project deleted");
            fetchProjects();
        } catch (error) {
            toast.error("Failed to delete project");
        } finally {
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
        }
    };

    const handleEdit = (project: any) => {
        setEditingProject(project);
        setIsDialogOpen(true);
    };

    const handleCreate = () => {
        setEditingProject(null);
        setIsDialogOpen(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "In Progress": return "bg-blue-50 text-blue-700 hover:bg-blue-100";
            case "In Review": return "bg-orange-50 text-orange-700 hover:bg-orange-100";
            case "Completed": return "bg-green-50 text-green-700 hover:bg-green-100";
            case "Delivered": return "bg-green-50 text-green-700 hover:bg-green-100";
            case "On Hold": return "bg-gray-100 text-gray-600 hover:bg-gray-200";
            default: return "bg-gray-50 text-gray-600 hover:bg-gray-100";
        }
    };

    const getInitials = (name: string) => {
        return name
            ?.split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2) || "U";
    };

    const filteredProjects = projects.filter((project) => {
        const matchesSearch = project.name.toLowerCase().includes(search.toLowerCase()) ||
            (project.client?.name || "").toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "all" || project.status === statusFilter; // Note: Select values must match status enum or be mapped
        const matchesType = typeFilter === "all" || project.type === typeFilter;

        // Map select values to status strings if needed, currently assuming exact match or 'all'
        // Just correcting possible mismatch: UI uses lowercase values in select (e.g. 'progress'), DB uses 'In Progress'
        // Let's adjust the Select logic or the filter logic. 
        // Simpler: Adjust Select values to match DB strings or handle mapping here.
        // Let's adjust Select values in the UI below to match DB.
        return matchesSearch && matchesStatus && matchesType;
    });

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Projects</h1>
                    <p className="text-gray-500">Track and manage all your development and research projects.</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col lg:flex-row items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-gray-900 min-w-[100px]">All Projects</h2>

                    <div className="flex flex-col sm:flex-row w-full lg:w-auto items-center gap-4">
                        <div className="relative flex-1 sm:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Search projects or clients..."
                                className="pl-10 border-gray-200"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full sm:w-auto">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full sm:w-[130px] border-gray-200 text-gray-600">
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="In Review">In Review</SelectItem>
                                    <SelectItem value="Completed">Completed</SelectItem>
                                    <SelectItem value="On Hold">On Hold</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger className="w-full sm:w-[130px] border-gray-200 text-gray-600">
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="Development">Development</SelectItem>
                                    <SelectItem value="Research">Research</SelectItem>
                                    <SelectItem value="Design">Design</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap">
                                <Plus className="w-4 h-4 mr-2" /> New Project
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                                <TableHead className="w-[300px] text-gray-500 font-medium">Project</TableHead>
                                <TableHead className="hidden lg:table-cell text-gray-500 font-medium">Client</TableHead>
                                <TableHead className="text-gray-500 font-medium">Status</TableHead>
                                <TableHead className="hidden lg:table-cell w-[200px] text-gray-500 font-medium">Progress</TableHead>
                                <TableHead className="hidden lg:table-cell text-gray-500 font-medium">Manager</TableHead>
                                <TableHead className="hidden lg:table-cell text-gray-500 font-medium">Deadline</TableHead>
                                <TableHead className="w-[50px] text-center text-gray-500 font-medium">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center">
                                        <div className="flex justify-center items-center gap-2 text-gray-500">
                                            <Spinner size="md" />
                                            Loading projects...
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredProjects.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center text-gray-500">
                                        No projects found. Create one to get started.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredProjects.map((project) => (
                                    <TableRow key={project._id} className="hover:bg-gray-50">
                                        <TableCell>
                                            <div>
                                                <div className="font-semibold text-gray-900 mb-1">{project.name}</div>
                                                <Badge variant="outline" className="text-xs font-normal text-gray-500 border-gray-200">
                                                    {project.type}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage src={project.client?.avatar} />
                                                    <AvatarFallback>{getInitials(project.client?.name || project.client?.email || "?")}</AvatarFallback>
                                                </Avatar>
                                                <span>{project.client?.name || project.client?.email || "Unknown"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="secondary"
                                                className={`font-normal ${getStatusColor(project.status)}`}
                                            >
                                                {project.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm font-medium text-gray-700 w-8">{project.progress}%</span>
                                                <Progress value={project.progress} className="h-1.5 flex-1" />
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-600">{project.manager}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            <div className="flex items-center text-gray-500 text-sm">
                                                <Calendar className="w-3.5 h-3.5 mr-2 text-gray-400" />
                                                {new Date(project.deadline).toLocaleDateString()}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                                                        <MoreHorizontal className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleEdit(project)}>
                                                        Edit Project
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => window.location.href = `/admin/projects/${project._id}/meetings`}>
                                                        Manage Meetings
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => window.location.href = `/admin/projects/${project._id}/documents`}>
                                                        Manage Documents
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600"
                                                        onClick={() => confirmDelete(project._id)}
                                                    >
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <ProjectDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                project={editingProject}
                onSuccess={fetchProjects}
            />

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Project"
                description="Are you sure you want to delete this project? This action cannot be undone and will remove all associated data including invoices, milestones, and documents."
                confirmText="Delete Project"
                variant="destructive"
            />
        </div>
    );
}


