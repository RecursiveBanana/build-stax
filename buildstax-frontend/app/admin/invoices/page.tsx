"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Plus, Search, Filter, Receipt, Download, Trash2, Edit } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";

export default function AdminInvoicesPage() {
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);

    // Filter State
    const [searchQuery, setSearchQuery] = useState("");

    // Create Form State
    const [clients, setClients] = useState<any[]>([]);
    const [projects, setProjects] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        client: "",
        project: "",
        dueDate: "",
        gstEnabled: false,
        items: [{ description: "", amount: "" }],
    });

    useEffect(() => {
        fetchInvoices();
        fetchClientsAndProjects();
    }, []);

    const fetchInvoices = async () => {
        setLoading(true);
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/invoices`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInvoices(res.data);
        } catch (error) {
            console.error("Failed to fetch invoices", error);
            toast.error("Failed to load invoices");
        } finally {
            setLoading(false);
        }
    };

    const fetchClientsAndProjects = async () => {
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const [clientsRes, projectsRes] = await Promise.all([
                axios.get(`${process.env.NEXT_PUBLIC_API_URL}/clients`, config),
                axios.get(`${process.env.NEXT_PUBLIC_API_URL}/projects`, config)
            ]);

            setClients(clientsRes.data);
            setProjects(projectsRes.data);
        } catch (error) {
            console.error("Failed to fetch form data", error);
        }
    };

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const token = Cookies.get("token");
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/billing/invoices`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Invoice created successfully");
            setIsCreateOpen(false);
            setFormData({
                client: "",
                project: "",
                dueDate: "",
                gstEnabled: false,
                items: [{ description: "", amount: "" }],
            });
            fetchInvoices();
        } catch (error) {
            console.error("Failed to create invoice", error);
            toast.error("Failed to create invoice");
        } finally {
            setIsSubmitting(false);
        }
    };

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { description: "", amount: "" }]
        });
    };

    const removeItem = (index: number) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData({ ...formData, items: newItems });
    };

    const updateItem = (index: number, field: string, value: string) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setFormData({ ...formData, items: newItems });
    };

    const handleDownload = async (invoiceId: string, invoiceNumber: string) => {
        try {
            const token = Cookies.get("token");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/invoices/${invoiceId}/download`, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob', // Important for handling binary data
            });

            // Create a URL for the blob
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${invoiceNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
        } catch (error) {
            console.error("Failed to download invoice", error);
            toast.error("Failed to download invoice");
        }
    };

    const handleDeleteClick = (invoiceId: string) => {
        setInvoiceToDelete(invoiceId);
    };

    const confirmDelete = async () => {
        if (!invoiceToDelete) return;

        try {
            const token = Cookies.get("token");
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/billing/invoices/${invoiceToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Invoice deleted successfully");
            fetchInvoices();
        } catch (error) {
            console.error("Failed to delete invoice", error);
            toast.error("Failed to delete invoice");
        } finally {
            setInvoiceToDelete(null);
        }
    };

    const filteredInvoices = invoices.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inv.client?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
                    <p className="text-gray-500">Manage billing and invoice generation.</p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" /> Create Invoice
                </Button>
            </div>

            <div className="flex items-center gap-4 bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Search by invoice number or client..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 bg-gray-50 border-gray-200"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-10">
                    <Spinner size="lg" className="text-gray-400" />
                </div>
            ) : filteredInvoices.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-lg border border-gray-100">
                    <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                        <Receipt className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No Invoices Found</h3>
                    <p className="text-gray-500">Create a new invoice to get started.</p>
                </div>
            ) : (
                <Card className="overflow-hidden border-gray-100">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50">
                                    <TableHead>Invoice #</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Project</TableHead>
                                    <TableHead>Amount (Total / Paid)</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredInvoices.map((inv) => (
                                    <TableRow key={inv._id} className="hover:bg-gray-50">
                                        <TableCell className="font-medium">{inv.invoiceNumber}</TableCell>
                                        <TableCell>{inv.client?.name || "Unknown"}</TableCell>
                                        <TableCell>{inv.project?.name || "N/A"}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-semibold">₹{inv.amount.toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">Paid: ₹{(inv.paidAmount || 0).toLocaleString()}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{new Date(inv.dueDate).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className={
                                                inv.status === 'Paid' ? "bg-green-100 text-green-700 hover:bg-green-200" :
                                                    ((inv.paidAmount || 0) > 0 && (inv.paidAmount || 0) < inv.amount) ? "bg-blue-100 text-blue-700 hover:bg-blue-200" :
                                                        inv.status === 'Overdue' ? "bg-red-100 text-red-700 hover:bg-red-200" :
                                                            "bg-orange-100 text-orange-700 hover:bg-orange-200"
                                            }>
                                                {((inv.paidAmount || 0) > 0 && (inv.paidAmount || 0) < inv.amount) ? "Partial" : inv.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="sm" onClick={() => handleDownload(inv._id, inv.invoiceNumber)}>
                                                    <Download className="w-4 h-4 text-gray-500" />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(inv._id)}>
                                                    <Trash2 className="w-4 h-4 text-red-500" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            )}

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Create New Invoice</DialogTitle>
                        <DialogDescription>Generate a new invoice for a client project.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateInvoice} className="space-y-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Client</Label>
                                <Select
                                    value={formData.client}
                                    onValueChange={(val) => setFormData({ ...formData, client: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Client" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.map(c => (
                                            <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Project</Label>
                                <Select
                                    value={formData.project}
                                    onValueChange={(val) => setFormData({ ...formData, project: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Project" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projects.map(p => (
                                            <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Due Date</Label>
                            <Input
                                type="date"
                                value={formData.dueDate}
                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label>Invoice Items</Label>
                                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                    <Plus className="w-4 h-4 mr-2" /> Add Item
                                </Button>
                            </div>

                            {formData.items.map((item, index) => (
                                <div key={index} className="flex gap-3 items-start">
                                    <div className="flex-1">
                                        <Input
                                            placeholder="Description"
                                            value={item.description}
                                            onChange={(e) => updateItem(index, 'description', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="w-32">
                                        <Input
                                            placeholder="Amount"
                                            type="number"
                                            value={item.amount}
                                            onChange={(e) => updateItem(index, 'amount', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => removeItem(index)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                            <div className="space-y-0.5">
                                <Label className="text-base">Enable GST (18%)</Label>
                                <p className="text-sm text-gray-500">Automatically calculate and add GST.</p>
                            </div>
                            <Switch
                                checked={formData.gstEnabled}
                                onCheckedChange={(checked) => setFormData({ ...formData, gstEnabled: checked })}
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
                                {isSubmitting ? (
                                    <><Spinner size="sm" className="mr-2" /> Creating...</>
                                ) : "Create Invoice"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!invoiceToDelete} onOpenChange={(open) => !open && setInvoiceToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the invoice from the server.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
