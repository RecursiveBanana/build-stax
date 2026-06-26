"use client";

import { Search, FileText, Upload, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { ResearchStages } from "@/components/admin/ResearchStages";
import { ResearchDocumentsDialog } from "@/components/admin/ResearchDocumentsDialog";
import { toast } from "sonner";

export default function AdminResearchPage() {
    const [researches, setResearches] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // Document Dialog State
    const [isDocDialogOpen, setIsDocDialogOpen] = useState(false);
    const [selectedResearchForDocs, setSelectedResearchForDocs] = useState<any>(null);

    const fetchResearch = async () => {
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/research`, config);
            setResearches(res.data);
        } catch (error) {
            console.error("Failed to fetch research projects");
        }
    };

    const handleViewDocs = (research: any) => {
        setSelectedResearchForDocs(research);
        setIsDocDialogOpen(true);
    };

    useEffect(() => {
        fetchResearch();
    }, []);

    // Status color mapping
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'In Review': return 'bg-orange-50 text-orange-700 hover:bg-orange-100';
            case 'On Hold': return 'bg-gray-100 text-gray-600 hover:bg-gray-200';
            case 'Completed': return 'bg-green-50 text-green-700 hover:bg-green-100';
            default: return 'bg-blue-50 text-blue-700 hover:bg-blue-100'; // In Progress
        }
    };

    const filteredResearches = researches.filter(r => {
        const matchesStatus = statusFilter === "all" || r.status === statusFilter;
        const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (r.client?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Research Projects</h1>
                <p className="text-gray-500">Manage research papers, track stages, and monitor submissions.</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-[300px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 bg-white border-gray-200"
                    />
                </div>
                <div className="w-full sm:w-[200px]">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full bg-white border-gray-200 text-gray-600">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="In Review">In Review</SelectItem>
                            <SelectItem value="On Hold">On Hold</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Projects List */}
            <div className="space-y-6">
                {filteredResearches.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 bg-white rounded-xl border border-gray-100">
                        No research projects found. Create one to get started.
                    </div>
                ) : (
                    filteredResearches.map((project) => (
                        <div key={project._id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="p-6">
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h2 className="text-xl font-bold text-gray-900">{project.title}</h2>
                                            <Badge variant="secondary" className={`font-normal ${getStatusColor(project.status)}`}>
                                                {project.status}
                                            </Badge>
                                        </div>
                                        <div className="text-gray-500">{project.client?.name || "Unknown Client"}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm text-gray-500 mb-1">Deadline</div>
                                        <div className="font-semibold text-gray-900 mb-2">
                                            {new Date(project.deadline).toLocaleDateString()}
                                        </div>
                                        {project.plagiarismScore !== null && (
                                            <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-green-50 text-green-700 text-xs font-medium">
                                                <ShieldCheck className="w-3 h-3" />
                                                {project.plagiarismScore}% Plagiarism
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <div className="flex items-center justify-between text-sm mb-2">
                                        <span className="text-gray-500">Overall Progress</span>
                                        <span className="font-bold text-gray-900">{project.progress}%</span>
                                    </div>
                                    <Progress value={project.progress} className="h-2" />
                                </div>

                                <div className="mb-3">
                                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Research Stages</h3>
                                    <ResearchStages
                                        researchId={project._id}
                                        stages={project.stages}
                                        onUpdate={fetchResearch}
                                    />
                                </div>
                            </div>

                            <div className="bg-gray-50/50 border-t border-gray-100 p-4 flex flex-wrap gap-3 items-center justify-between">
                                <div className="flex gap-3">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="bg-white hover:bg-gray-50 text-gray-700 border-gray-200"
                                        onClick={() => handleViewDocs(project)}
                                    >
                                        <FileText className="w-4 h-4 mr-2" /> View Draft
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="bg-white hover:bg-gray-50 text-gray-700 border-gray-200"
                                        onClick={() => handleViewDocs(project)}
                                    >
                                        <Upload className="w-4 h-4 mr-2" /> Upload Version
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <ResearchDocumentsDialog
                open={isDocDialogOpen}
                onOpenChange={setIsDocDialogOpen}
                research={selectedResearchForDocs}
                onUpdate={fetchResearch}
            />
        </div>
    );
}
