import { FileText, Image as ImageIcon, File, Download, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Document } from "@/types";

interface DocumentListProps {
    documents: Document[];
    onDelete?: (doc: Document) => void;
    canDelete?: boolean;
}

export function DocumentList({ documents, onDelete, canDelete = false }: DocumentListProps) {
    if (!documents || documents.length === 0) {
        return (
            <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/50">
                <File className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No documents yet</p>
                <p className="text-xs text-gray-400">Documents uploaded to this project will appear here.</p>
            </div>
        );
    }

    const getIcon = (type: string) => {
        if (type === 'image') return ImageIcon;
        if (type === 'pdf') return FileText;
        return File;
    };

    const getIconColor = (type: string) => {
        if (type === 'image') return "text-blue-600 bg-blue-50";
        if (type === 'pdf') return "text-red-600 bg-red-50";
        return "text-gray-600 bg-gray-50";
    };

    // Calculate Server URL
    // Assuming NEXT_PUBLIC_API_URL includes '/api' (e.g. http://localhost:5001/api)
    // We want http://localhost:5001
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
    const SERVER_URL = API_URL.replace('/api', '');

    return (
        <div className="space-y-3">
            {documents.map((doc, index) => {
                const Icon = getIcon(doc.type);
                const colorClass = getIconColor(doc.type);

                // Construct full URL if it's relative
                const docUrl = doc.url.startsWith('http') ? doc.url : `${SERVER_URL}${doc.url}`;

                return (
                    <div key={index} className="group bg-white rounded-xl border border-gray-100 p-3 flex items-center justify-between hover:shadow-sm transition-all shadow-sm">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className={`p-2.5 rounded-lg ${colorClass.split(' ')[1]}`}>
                                <Icon className={`w-5 h-5 ${colorClass.split(' ')[0]}`} />
                            </div>
                            <div className="min-w-0">
                                <div className="font-semibold text-gray-900 truncate text-sm mb-0.5">{doc.name}</div>
                                <div className="text-xs text-gray-500 flex items-center gap-2">
                                    <span className="truncate">{doc.size || "Unknown Size"}</span>
                                    <span className="text-gray-300">•</span>
                                    <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 ml-3">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600" asChild>
                                <a href={docUrl} target="_blank" rel="noopener noreferrer">
                                    <Download className="w-4 h-4" />
                                </a>
                            </Button>

                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600" asChild>
                                <a href={docUrl} target="_blank" rel="noopener noreferrer">
                                    <Eye className="w-4 h-4" />
                                </a>
                            </Button>

                            {canDelete && onDelete && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => onDelete(doc)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
