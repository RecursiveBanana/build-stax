"use client";

import { useState, useEffect } from "react";
import { Search, Plus, MoreHorizontal, Trash2 } from "lucide-react";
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
import {
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { ClientDialog } from "@/components/admin/ClientDialog";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";

export default function AdminClientsPage() {
    const [clients, setClients] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [clientToDelete, setClientToDelete] = useState<string | null>(null);

    const fetchClients = async () => {
        setIsLoading(true);
        try {
            const token = Cookies.get("token");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/clients`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClients(response.data);
        } catch (error) {
            toast.error("Failed to fetch clients");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handleDeleteClick = (id: string) => {
        setClientToDelete(id);
    };

    const confirmDelete = async () => {
        if (!clientToDelete) return;

        try {
            const token = Cookies.get("token");
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/users/${clientToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Client deleted successfully");
            fetchClients();
        } catch (error) {
            console.error("Failed to delete client", error);
            toast.error("Failed to delete client");
        } finally {
            setClientToDelete(null);
        }
    };

    const filteredClients = clients.filter(client =>
        client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2);
    };

    const getAvatarBg = (id: string) => {
        // Simple consistent color generation based on ID char
        const colors = ["bg-blue-100 text-blue-600", "bg-green-100 text-green-600", "bg-purple-100 text-purple-600", "bg-orange-100 text-orange-600"];
        const index = id.charCodeAt(0) % colors.length;
        return colors[index];
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Clients</h1>
                <p className="text-gray-500">Manage your client relationships and track their projects.</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-gray-900">All Clients</h2>
                    <div className="flex w-full sm:w-auto items-center gap-4">
                        <div className="relative flex-1 sm:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Search clients..."
                                className="pl-10 border-gray-200"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <ClientDialog onClientSaved={fetchClients} />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                                <TableHead className="w-[300px] text-gray-500 font-medium">Client</TableHead>
                                <TableHead className="hidden md:table-cell text-gray-500 font-medium">Company</TableHead>
                                <TableHead className="text-gray-500 font-medium">Status</TableHead>
                                <TableHead className="hidden md:table-cell text-center text-gray-500 font-medium">Phone</TableHead>
                                <TableHead className="hidden md:table-cell text-right text-gray-500 font-medium">Role</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">Loading clients...</TableCell>
                                </TableRow>
                            ) : filteredClients.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">No clients found.</TableCell>
                                </TableRow>
                            ) : (
                                filteredClients.map((client) => (
                                    <TableRow key={client._id} className="hover:bg-gray-50">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className={`h-10 w-10 ${getAvatarBg(client._id)}`}>
                                                    <AvatarFallback className={getAvatarBg(client._id)}>
                                                        {getInitials(client.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium text-gray-900">{client.name}</div>
                                                    <div className="text-sm text-gray-500">{client.email}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-gray-600">{client.company || "-"}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="secondary"
                                                className={`font-normal ${client.status === "Active"
                                                    ? "bg-green-50 text-green-700 hover:bg-green-50"
                                                    : "bg-gray-100 text-gray-600 hover:bg-gray-100"
                                                    }`}
                                            >
                                                {client.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-center text-gray-600">{client.phone || "-"}</TableCell>
                                        <TableCell className="hidden md:table-cell text-right font-medium text-gray-900 capitalize">{client.role}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-2">
                                                <ClientDialog
                                                    clientToEdit={client}
                                                    onClientSaved={fetchClients}
                                                    trigger={
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-600">
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    }
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
                                                    onClick={() => handleDeleteClick(client._id)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <AlertDialog open={!!clientToDelete} onOpenChange={(open) => !open && setClientToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Client?</AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="text-sm text-muted-foreground">
                                This action is irreversible. It will permanently delete the client account along with **ALL associated data**:
                                <ul className="list-disc list-inside mt-2 text-red-600 font-medium">
                                    <li>All Projects & Tasks</li>
                                    <li>All Invoices & Payments</li>
                                    <li>All Research & Files</li>
                                    <li>Chat History & Logs</li>
                                </ul>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete Client & Data
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
