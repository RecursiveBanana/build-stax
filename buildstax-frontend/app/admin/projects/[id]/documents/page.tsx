"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Upload, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocumentList } from "@/components/dashboard/DocumentList";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";
import Link from "next/link";
import { Project } from "@/types";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

export default function ProjectDocumentsPage() {
    const params = useParams();
    const router = useRouter();
    const projectId = params.id as string;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);

    const fetchProject = async () => {
        setIsLoading(true);
        try {
            const data = await projectService.getProjectById(projectId);
            setProject(data);
        } catch (error) {
            console.error("Failed to fetch project", error);
            toast.error("Failed to load project details");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchProject();
        }
    }, [projectId]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            await projectService.uploadProjectDocument(projectId, file);
            toast.success("Document uploaded successfully");
            fetchProject(); // Refresh list
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Failed to upload document");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    // Confirmation Dialog State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [docToDelete, setDocToDelete] = useState<any | null>(null);

    const confirmDelete = (doc: any) => {
        setDocToDelete(doc);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!project || !docToDelete) return;

        try {
            // Check if docToDelete has _id
            if (!docToDelete._id) {
                toast.error("Document ID missing. Cannot delete remotely.");
                return;
            }
            await projectService.deleteProjectDocument(projectId, docToDelete._id);
            toast.success("Document deleted");

            // Refetch project to update list (simpler than manual filter)
            fetchProject();
        } catch (error) {
            console.error("Delete failed", error);
            toast.error("Failed to delete document");
        } finally {
            setIsDeleteModalOpen(false);
            setDocToDelete(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <Spinner size="lg" className="text-gray-400" />
            </div>
        );
    }

    if (!project) {
        return <div className="text-center py-20">Project not found</div>;
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-4 h-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">Manage Documents</h1>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Link href="/admin/projects" className="hover:text-gray-900">Projects</Link>
                        <span>&gt;</span>
                        <span className="text-gray-900">{project.name}</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-900">All Files</h2>
                    <div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={handleFileUpload}
                        />
                        <Button
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                        >
                            {isUploading ? <Spinner size="sm" className="mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                            Upload New Document
                        </Button>
                    </div>
                </div>

                <DocumentList
                    documents={project.documents || []}
                    canDelete={true}
                    onDelete={confirmDelete}
                />
            </div>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Document"
                description={`Are you sure you want to delete ${docToDelete?.name}? This action cannot be undone.`}
                confirmText="Delete Document"
                variant="destructive"
            />
        </div>
    );
}
