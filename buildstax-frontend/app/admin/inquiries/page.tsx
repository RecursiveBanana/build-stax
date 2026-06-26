"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { format } from "date-fns";
import { Search, Mail, Eye, Trash2, CheckCircle, XCircle, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface Inquiry {
    _id: string;
    name: string;
    email: string;
    projectType: string;
    description: string;
    status: 'New' | 'Contacted' | 'Resolved';
    createdAt: string;
}

export default function AdminInquiriesPage() {
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);

    const fetchInquiries = async () => {
        try {
            const token = document.cookie.replace(/(?:^|.*;\s*)token\s*=\s*([^;]*).*$|^.*$/, "$1");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/inquiries`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInquiries(response.data);
        } catch (error) {
            toast.error("Failed to fetch inquiries");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchInquiries();
    }, []);

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        try {
            const token = document.cookie.replace(/(?:^|.*;\s*)token\s*=\s*([^;]*).*$|^.*$/, "$1");
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/inquiries/${id}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`Status updated to ${newStatus}`);
            fetchInquiries();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    // Confirmation Dialog State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [inquiryToDelete, setInquiryToDelete] = useState<string | null>(null);

    const confirmDelete = (id: string) => {
        setInquiryToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!inquiryToDelete) return;

        try {
            const token = document.cookie.replace(/(?:^|.*;\s*)token\s*=\s*([^;]*).*$|^.*$/, "$1");
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/inquiries/${inquiryToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Inquiry deleted");
            fetchInquiries();
            setIsViewOpen(false);
        } catch (error) {
            toast.error("Failed to delete inquiry");
        } finally {
            setIsDeleteModalOpen(false);
            setInquiryToDelete(null);
        }
    };

    const filteredInquiries = inquiries.filter(inquiry =>
        inquiry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.projectType.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'New': return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
            case 'Contacted': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
            case 'Resolved': return 'bg-green-100 text-green-800 hover:bg-green-200';
            default: return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Project Inquiries</h1>
                    <p className="text-gray-500">Manage incoming project requests and leads.</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search inquiries..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Project Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    <div className="flex justify-center items-center gap-2 text-gray-500">
                                        <Spinner size="md" />
                                        Loading inquiries...
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : filteredInquiries.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                    No inquiries found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredInquiries.map((inquiry) => (
                                <TableRow key={inquiry._id} className="group">
                                    <TableCell className="whitespace-nowrap text-gray-500">
                                        {format(new Date(inquiry.createdAt), "MMM d, yyyy")}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-gray-900">{inquiry.name}</span>
                                            <span className="text-xs text-gray-500">{inquiry.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{inquiry.projectType}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`border-0 ${getStatusColor(inquiry.status)}`}>
                                            {inquiry.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => {
                                                    setSelectedInquiry(inquiry);
                                                    setIsViewOpen(true);
                                                }}
                                            >
                                                <Eye className="w-4 h-4 text-gray-500" />
                                            </Button>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreVertical className="w-4 h-4 text-gray-500" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => window.location.href = `mailto:${inquiry.email}`}>
                                                        <Mail className="w-4 h-4 mr-2" /> Email Client
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusUpdate(inquiry._id, 'Contacted')}>
                                                        <CheckCircle className="w-4 h-4 mr-2" /> Mark Contacted
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusUpdate(inquiry._id, 'Resolved')}>
                                                        <CheckCircle className="w-4 h-4 mr-2" /> Mark Resolved
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600"
                                                        onClick={() => confirmDelete(inquiry._id)}
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* View Dialog */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Inquiry Details</DialogTitle>
                        <DialogDescription>
                            Review the inquiry details below.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedInquiry && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="block text-gray-500 mb-1">Name</span>
                                    <span className="font-medium text-gray-900">{selectedInquiry.name}</span>
                                </div>
                                <div>
                                    <span className="block text-gray-500 mb-1">Date</span>
                                    <span className="font-medium text-gray-900">
                                        {format(new Date(selectedInquiry.createdAt), "PPP p")}
                                    </span>
                                </div>
                                <div className="col-span-2">
                                    <span className="block text-gray-500 mb-1">Email</span>
                                    <a href={`mailto:${selectedInquiry.email}`} className="font-medium text-blue-600 hover:underline">
                                        {selectedInquiry.email}
                                    </a>
                                </div>
                                <div className="col-span-2">
                                    <span className="block text-gray-500 mb-1">Project Type</span>
                                    <Badge variant="secondary">{selectedInquiry.projectType}</Badge>
                                </div>
                            </div>

                            <div>
                                <span className="block text-gray-500 mb-2 text-sm">Message</span>
                                <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap leading-relaxed border border-gray-100">
                                    {selectedInquiry.description}
                                </div>
                            </div>

                            <div className="flex gap-2 justify-end pt-4">
                                <Button variant="outline" onClick={() => setIsViewOpen(false)}>
                                    Close
                                </Button>
                                <Button onClick={() => window.location.href = `mailto:${selectedInquiry.email}`}>
                                    <Mail className="w-4 h-4 mr-2" /> Reply via Email
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Inquiry"
                description="Are you sure you want to delete this inquiry? This action cannot be undone."
                confirmText="Delete Inquiry"
                variant="destructive"
            />
        </div >
    );
}
