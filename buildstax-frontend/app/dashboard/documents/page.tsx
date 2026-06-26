"use client";

import { Upload, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DocumentCard } from "@/components/dashboard/DocumentCard";

export default function DocumentsPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Documents & Files</h1>
                    <p className="text-gray-500">Access and manage project documents.</p>
                </div>
                <Button className="bg-[#1E293B] hover:bg-[#2D3A52] gap-2">
                    <Upload className="w-4 h-4" /> Upload File
                </Button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Search documents..."
                        className="pl-10 border-gray-200 bg-gray-50/50"
                    />
                </div>
                <Select defaultValue="all">
                    <SelectTrigger className="w-full md:w-[200px] border-gray-200 bg-gray-50/50">
                        <SelectValue placeholder="Select Project" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Projects</SelectItem>
                        <SelectItem value="ecommerce">E-Commerce</SelectItem>
                        <SelectItem value="mobile">Mobile App</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <DocumentCard
                    title="Project Requirements Document"
                    type="PDF"
                    size="2.4 MB"
                    date="Nov 15, 2025"
                    version="v3"
                    author="Buildstax Team"
                    comments={5}
                />
                <DocumentCard
                    title="UI Design Specifications"
                    type="Figma"
                    size="15 MB"
                    date="Dec 20, 2025"
                    version="v8"
                    author="Alex Chen"
                    comments={12}
                />
                <DocumentCard
                    title="API Documentation"
                    type="MD"
                    size="156 KB"
                    date="Jan 3, 2026"
                    version="v2"
                    author="Buildstax Team"
                    comments={3}
                />
            </div>
        </div>
    );
}
