"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { CheckCircle, XCircle, ExternalLink, Clock, FileText, CreditCard } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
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
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("Pending"); // Pending, Verified, Rejected
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [selectedProof, setSelectedProof] = useState<string | null>(null);

    // Confirmation Modal State
    const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
    const [verificationData, setVerificationData] = useState<{ id: string, status: 'Verified' | 'Rejected' } | null>(null);

    // Filter Stats
    const [stats, setStats] = useState({
        pending: 0,
        verified: 0,
        recentAmount: 0
    });

    useEffect(() => {
        fetchPayments();
    }, [statusFilter]);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/payments?status=${statusFilter}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPayments(res.data);

            // Should also fetch counts if API supported it, but for now we rely on separate calls or just this list
            // Just for UI feel, I'll leave stats static or simple calculation if I fetch all.
            // Since I filter by status on backend, I can't calc stats for others easily without multiple calls. 
            // I'll skip stats card dynamic data for filters I don't have.

        } catch (error) {
            console.error("Failed to fetch payments", error);
            toast.error("Failed to fetch payments");
        } finally {
            setLoading(false);
        }
    };

    const confirmVerify = (id: string, newStatus: 'Verified' | 'Rejected') => {
        setVerificationData({ id, status: newStatus });
        setIsVerificationModalOpen(true);
    };

    const handleVerify = async () => {
        if (!verificationData) return;
        const { id, status: newStatus } = verificationData;

        setActionLoading(id);
        try {
            const token = Cookies.get("token");
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/billing/payments/${id}/verify`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`Payment ${newStatus} successfully`);
            fetchPayments(); // Refresh list
        } catch (error) {
            console.error("Verification failed", error);
            toast.error("Failed to update payment status");
        } finally {
            setActionLoading(null);
            setIsVerificationModalOpen(false);
            setVerificationData(null);
        }
    };

    const openProof = (url: string) => {
        // Fix relative URLs if needed, assuming backend returns /uploads/...
        const fullUrl = url.startsWith('http') ? url : `${(process.env.NEXT_PUBLIC_API_URL || '').replace('/api', '')}${url}`;
        window.open(fullUrl, '_blank');
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Payment Verification</h1>
                <p className="text-gray-500">Verify client payments and manage billing history.</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 border-b border-gray-200 pb-1">
                {['Pending', 'Verified', 'Rejected'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${statusFilter === status
                            ? "bg-white border text-blue-600 border-gray-200 border-b-white -mb-[1px]"
                            : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        {status} Payments
                    </button>
                ))}
            </div>

            {/* Content */}
            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <Spinner size="lg" className="text-gray-400" />
                        </div>
                    ) : payments.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                                <CreditCard className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">No {statusFilter} Payments</h3>
                            <p className="text-gray-500">There are no payments in this category.</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Invoice (Total / Due)</TableHead>
                                    <TableHead>Method / Txn ID</TableHead>
                                    <TableHead>Proof</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment._id}>
                                        <TableCell className="whitespace-nowrap font-medium text-gray-600">
                                            {new Date(payment.createdAt).toLocaleDateString()}
                                            <div className="text-xs text-gray-400">{new Date(payment.createdAt).toLocaleTimeString()}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-gray-900">{payment.client?.name || 'Unknown'}</div>
                                            <div className="text-xs text-gray-500">{payment.client?.email}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-bold text-gray-900">₹{payment.amount.toLocaleString()}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <Badge variant="outline" className="w-fit mb-1">{payment.invoice?.invoiceNumber}</Badge>
                                                <span className="text-xs text-gray-500">
                                                    Total: ₹{payment.invoice?.amount?.toLocaleString()}
                                                </span>
                                                <span className="text-xs text-red-500">
                                                    Due: ₹{(payment.invoice?.amount - (payment.invoice?.paidAmount || 0))?.toLocaleString()}
                                                </span>
                                            </div>
                                            <div className="text-xs text-gray-400 mt-0.5">{payment.invoice?.project?.name}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium">{payment.method}</span>
                                                <span className="text-xs text-gray-500 font-mono">{payment.transactionId}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {payment.proof ? (
                                                <Button variant="ghost" size="sm" className="h-8 gap-2 text-blue-600" onClick={() => openProof(payment.proof)}>
                                                    <FileText className="w-4 h-4" /> View
                                                </Button>
                                            ) : (
                                                <span className="text-gray-400 text-sm cursor-not-allowed">No Proof</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {payment.status === 'Pending' ? (
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                        onClick={() => confirmVerify(payment._id, 'Rejected')}
                                                        disabled={actionLoading === payment._id}
                                                    >
                                                        {actionLoading === payment._id ? <Spinner size="sm" /> : "Reject"}
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700 text-white"
                                                        onClick={() => confirmVerify(payment._id, 'Verified')}
                                                        disabled={actionLoading === payment._id}
                                                    >
                                                        {actionLoading === payment._id ? <Spinner size="sm" /> : "Verify"}
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        payment.status === 'Verified'
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-700"
                                                    }
                                                >
                                                    {payment.status}
                                                </Badge>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <ConfirmationModal
                isOpen={isVerificationModalOpen}
                onClose={() => setIsVerificationModalOpen(false)}
                onConfirm={handleVerify}
                title={`Confirm Payment ${verificationData?.status}`}
                description={`Are you sure you want to mark this payment as ${verificationData?.status}? This will update the invoice status accordingly.`}
                confirmText={verificationData?.status === 'Verified' ? "Verify Payment" : "Reject Payment"}
                variant={verificationData?.status === 'Rejected' ? "destructive" : "default"}
            />
        </div>
    );
}
