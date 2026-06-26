"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FileText, Trash2, Upload, ExternalLink, File, Eye } from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";

interface ResearchDocumentsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    research: any;
    onUpdate: () => void;
}

export function ResearchDocumentsDialog({ open, onOpenChange, research, onUpdate }: ResearchDocumentsDialogProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadFile, setUploadFile] = useState<File | null>(null);

    const handleUpload = async (e: React.FormEvent) => {
        // ... existing code ...
        <form onSubmit={handleUpload} className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4">
                <Input
                    type="file"
                    onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                    accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                    required
                    className="flex-1"
                />
                <Button type="submit" disabled={isUploading || !uploadFile}>
                    {isUploading ? <><Spinner size="sm" className="mr-2" /> Uploading...</> : <><Upload className="w-4 h-4 mr-2" /> Upload New</>}
                </Button>
            </div>
        </form>
        e.preventDefault();
        if (!uploadFile) return;

        setIsUploading(true);
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // 1. Upload File
            const formData = new FormData();
            formData.append('image', uploadFile); // The backend expects 'image' field for now, though it handles docs

            const uploadRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    // Authorization header not strictly needed for /api/upload in provided code, but good practice if protected
                }
            });

            const fileUrl = uploadRes.data.url;
            const fileType = uploadFile.type;

            // 2. Link to Research
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/research/${research._id}/documents`,
                {
                    name: uploadFile.name,
                    url: fileUrl,
                    type: fileType
                },
                config
            );

            toast.success("Document uploaded");
            setUploadFile(null);
            onUpdate();
        } catch (error) {
            console.error(error);
            toast.error("Failed to upload document");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (docId: string) => {
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/research/${research._id}/documents/${docId}`, config);
            toast.success("Document deleted");
            onUpdate();
        } catch (error) {
            toast.error("Failed to delete document");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Documents: {research?.title}</DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {/* List */}
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        {research?.documents && research.documents.length > 0 ? (
                            research.documents.map((doc: any) => (
                                <div key={doc._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="h-8 w-8 rounded bg-blue-100 flex items-center justify-center flex-shrink-0 text-blue-600">
                                            <FileText className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{doc.name}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(doc.uploadedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => handleDelete(doc._id)}>
                                            <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-600" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-100 rounded-lg">
                                <File className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                <p>No documents uploaded yet</p>
                            </div>
                        )}
                    </div>

                    {/* Check backend upload endpoint logic. It returns relative path. 
                        Frontend needs to prepend API URL if it's served statically from backend.
                        Actually, uploadRoutes returns `/uploads/filename`.
                        If backend is localhost:5000, we need localhost:5000/uploads/filename.
                    */}

                    {/* Upload Form */}
                    <form onSubmit={handleUpload} className="space-y-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-4">
                            <Input
                                type="file"
                                onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                                accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                                required
                                className="flex-1"
                            />
                            <Button type="submit" disabled={isUploading || !uploadFile}>
                                {isUploading ? <><Spinner size="sm" className="mr-2" /> Uploading...</> : <>Upload New <Upload className="w-4 h-4 ml-2" /></>}
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
