"use client";

import { Search, Plus, MoreHorizontal, FileText, Image as ImageIcon, File, Download, Upload, Trash2, Share2, Eye, FolderInput, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const documents = [
    {
        id: 1,
        name: "E-Commerce Platform - Requirements.pdf",
        project: "E-Commerce Platform",
        size: "2.4 MB",
        type: "pdf",
        category: "Requirements",
        author: "Sarah Chen",
        date: "Dec 15",
        icon: FileText,
        iconColor: "text-red-600",
        iconBg: "bg-red-50"
    },
    {
        id: 2,
        name: "API Documentation v2.1.pdf",
        project: "E-Commerce Platform",
        size: "1.8 MB",
        type: "pdf",
        category: "Documentation",
        author: "John Miller",
        date: "Dec 20",
        icon: FileText,
        iconColor: "text-red-600",
        iconBg: "bg-red-50"
    },
    {
        id: 3,
        name: "UI Mockups - Final.fig",
        project: "Mobile Banking App",
        size: "45.2 MB",
        type: "image",
        category: "Design",
        author: "Emma Davis",
        date: "Dec 28",
        icon: ImageIcon,
        iconColor: "text-blue-600",
        iconBg: "bg-blue-50"
    },
    {
        id: 4,
        name: "Research Paper Draft v3.docx",
        project: "AI Research Paper",
        size: "890 KB",
        type: "doc",
        category: "Draft",
        author: "Dr. Alex Kim",
        date: "Jan 2",
        icon: FileText,
        iconColor: "text-blue-600",
        iconBg: "bg-blue-50"
    },
    {
        id: 5,
        name: "Security Audit Report.pdf",
        project: "Mobile Banking App",
        size: "3.1 MB",
        type: "pdf",
        category: "Report",
        author: "James Wong",
        date: "Dec 30",
        icon: FileText,
        iconColor: "text-red-600",
        iconBg: "bg-red-50"
    },
    {
        id: 6,
        name: "Logo Assets.zip",
        project: "Healthcare Dashboard",
        size: "12.4 MB",
        type: "zip",
        category: "Assets",
        author: "Client Upload",
        date: "Nov 15",
        icon: File,
        iconColor: "text-gray-600",
        iconBg: "bg-gray-50"
    }
];

export default function AdminDocumentsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Documents</h1>
                <p className="text-gray-500">Manage project files, deliverables, and documentation.</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-gray-900 min-w-[100px] hidden lg:block">All Documents</h2>

                <div className="flex flex-col sm:flex-row w-full lg:w-auto items-center gap-4">
                    <div className="relative flex-1 sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search documents..."
                            className="pl-10 border-gray-200 bg-white"
                        />
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <Select>
                            <SelectTrigger className="w-full sm:w-[150px] bg-white border-gray-200 text-gray-600">
                                <SelectValue placeholder="All Projects" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Projects</SelectItem>
                                <SelectItem value="ecommerce">E-Commerce</SelectItem>
                                <SelectItem value="banking">Banking App</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select>
                            <SelectTrigger className="w-full sm:w-[150px] bg-white border-gray-200 text-gray-600">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                <SelectItem value="requirements">Requirements</SelectItem>
                                <SelectItem value="design">Design</SelectItem>
                                <SelectItem value="documentation">Documentation</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap">
                            <Upload className="w-4 h-4 mr-2" /> Upload
                        </Button>
                    </div>
                </div>
            </div>

            {/* Documents List */}
            <div className="space-y-4">
                {documents.map((doc) => (
                    <div key={doc.id} className="group bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:shadow-sm transition-all shadow-sm">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className={`p-3 rounded-lg ${doc.iconBg}`}>
                                <doc.icon className={`w-6 h-6 ${doc.iconColor}`} />
                            </div>
                            <div className="min-w-0">
                                <div className="font-semibold text-gray-900 truncate mb-0.5">{doc.name}</div>
                                <div className="text-sm text-gray-500 flex items-center gap-2">
                                    <File className="w-3 h-3" />
                                    <span className="truncate">{doc.project}</span>
                                    <span className="text-gray-300">•</span>
                                    <span>{doc.size}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 sm:gap-8 ml-4">
                            <Badge variant="secondary" className="hidden sm:inline-flex bg-gray-100 text-gray-600 font-normal border-0">
                                {doc.category}
                            </Badge>

                            <div className="hidden md:block text-right">
                                <div className="text-sm font-medium text-gray-900">{doc.author}</div>
                                <div className="text-xs text-gray-500">{doc.date}</div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600">
                                    <Download className="w-4 h-4" />
                                </Button>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600">
                                            <MoreHorizontal className="w-4 h-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48">
                                        <DropdownMenuItem>
                                            <Eye className="w-4 h-4 mr-2" /> Preview
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <Share2 className="w-4 h-4 mr-2" /> Share
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <FolderInput className="w-4 h-4 mr-2" /> Move to...
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <History className="w-4 h-4 mr-2" /> Version History
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="text-red-600 focus:text-red-600">
                                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
