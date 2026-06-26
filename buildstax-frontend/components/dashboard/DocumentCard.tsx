import { FileText, Download, MessageSquare, FileCode, FileImage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DocumentCardProps {
    title: string;
    type: "PDF" | "Figma" | "MD" | "Image";
    size: string;
    date: string;
    version: string;
    author: string;
    comments: number;
}

export function DocumentCard({
    title,
    type,
    size,
    date,
    version,
    author,
    comments,
}: DocumentCardProps) {
    const getIcon = (type: string) => {
        switch (type) {
            case "PDF":
                return <FileText className="w-6 h-6 text-red-500" />;
            case "Figma":
                return <FileImage className="w-6 h-6 text-purple-500" />;
            case "MD":
                return <FileCode className="w-6 h-6 text-blue-500" />;
            default:
                return <FileText className="w-6 h-6 text-gray-500" />;
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col h-full hover:border-gray-200 transition-colors">
            <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
                    {getIcon(type)}
                </div>
                <div>
                    <h3 className="font-medium text-gray-900 line-clamp-2 mb-2">{title}</h3>
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600 font-mono text-xs uppercase rounded-sm px-1.5 py-0">
                            {type}
                        </Badge>
                        <span className="text-xs text-gray-500">{size}</span>
                    </div>
                </div>
            </div>

            <div className="mt-auto space-y-4">
                <div className="flex justify-between text-xs text-gray-500 border-b border-gray-50 pb-4">
                    <div>
                        <div className="flex items-center gap-1 mb-1">
                            <ClockIcon className="w-3 h-3" /> {date}
                        </div>
                        <span>by {author}</span>
                    </div>
                    <div className="text-right">
                        <div className="mb-1">{version}</div>
                        <div className="flex items-center gap-1 justify-end">
                            <MessageSquare className="w-3 h-3" /> {comments}
                        </div>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 gap-2 text-gray-600 border-gray-200">
                        <Download className="w-4 h-4" /> Download
                    </Button>
                    <Button variant="ghost" className="gap-2 text-gray-500">
                        <MessageSquare className="w-4 h-4" /> Comment
                    </Button>
                </div>
            </div>
        </div>
    );
}

function ClockIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    )
}
