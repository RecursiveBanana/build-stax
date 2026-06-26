"use client";

import { StatCard } from "@/components/dashboard/StatCard";
import { CheckCircle2, Clock, TrendingUp, Download, CheckCircle, Building2, Copy, Upload, CreditCard, History } from "lucide-react";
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
import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { Spinner } from "@/components/ui/spinner";

export default function PaymentsPage() {
    const [bankDetails, setBankDetails] = useState<any>(null);
    const [invoices, setInvoices] = useState<any[]>([]);
    const [payments, setPayments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

    // Payment Form State
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
    const [transactionId, setTransactionId] = useState("");
    const [paymentNotes, setPaymentNotes] = useState("");
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // Fetch Bank Details
            const adminRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/admins`, config);
            if (adminRes.data && adminRes.data.length > 0 && adminRes.data[0].bankDetails) {
                setBankDetails(adminRes.data[0].bankDetails);
            }

            // Fetch Invoices
            const invoiceRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/my-invoices`, config);
            setInvoices(invoiceRes.data);

            // Fetch Payments History
            const paymentRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/my-payments`, config);
            setPayments(paymentRes.data);

        } catch (error) {
            console.error("Failed to fetch data", error);
            toast.error("Failed to load payments data");
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
    };

    const handleOpenPayment = (invoice: any) => {
        setSelectedInvoice(invoice);
        // Default to remaining amount
        setPaymentAmount((invoice.amount - (invoice.paidAmount || 0)).toString());
        setIsPaymentOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setProofFile(e.target.files[0]);
        }
    };

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            let proofUrl = "";

            // 1. Upload Proof if exists
            if (proofFile) {
                const formData = new FormData();
                formData.append("image", proofFile); // backend expects 'image' key
                const uploadRes = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/upload`, formData, {
                    headers: { ...config.headers, "Content-Type": "multipart/form-data" }
                });
                proofUrl = uploadRes.data.url;
            }

            // 2. Submit Payment
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/billing/pay`, {
                invoiceId: selectedInvoice._id,
                amount: Number(paymentAmount),
                method: paymentMethod,
                transactionId,
                notes: paymentNotes,
                proof: proofUrl
            }, config);

            toast.success("Payment submitted for review!");
            setIsPaymentOpen(false);
            setProofFile(null);
            setPaymentNotes("");
            setTransactionId("");
            fetchData(); // Refresh list

        } catch (error) {
            console.error("Payment submission failed", error);
            toast.error("Failed to submit payment");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDownload = async (invoiceId: string, invoiceNumber: string) => {
        try {
            const token = Cookies.get("token");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/invoices/${invoiceId}/download`, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob',
            });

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

    // Calculate Stats
    const totalPaid = invoices.reduce((acc, inv) => acc + (inv.paidAmount || 0), 0);
    const totalContract = invoices.reduce((acc, inv) => acc + inv.amount, 0);
    const totalPending = totalContract - totalPaid;
    const paidPercentage = totalContract > 0 ? Math.round((totalPaid / totalContract) * 100) : 0;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Payments & Billing</h1>
                <p className="text-gray-500">View invoices and track payment history.</p>
            </div>

            {/* Bank Details Card */}
            {bankDetails && (
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-blue-700">
                            <Building2 className="w-5 h-5" /> Bank Transfer Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row gap-8">
                            {/* Left Side: Bank Details */}
                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                                <div className="col-span-1 sm:col-span-2">
                                    <p className="text-gray-500 mb-1">Account Name</p>
                                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                                        {bankDetails.accountName}
                                        <Copy className="w-3 h-3 text-gray-400 cursor-pointer hover:text-blue-600" onClick={() => copyToClipboard(bankDetails.accountName)} />
                                    </p>
                                </div>
                                <div className="col-span-1 sm:col-span-2">
                                    <p className="text-gray-500 mb-1">Account Number</p>
                                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                                        {bankDetails.accountNumber}
                                        <Copy className="w-3 h-3 text-gray-400 cursor-pointer hover:text-blue-600" onClick={() => copyToClipboard(bankDetails.accountNumber)} />
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">IFSC Code</p>
                                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                                        {bankDetails.ifscCode}
                                        <Copy className="w-3 h-3 text-gray-400 cursor-pointer hover:text-blue-600" onClick={() => copyToClipboard(bankDetails.ifscCode)} />
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Bank Name</p>
                                    <p className="font-semibold text-gray-900">{bankDetails.bankName}</p>
                                </div>
                                <div className="col-span-1 sm:col-span-2">
                                    <p className="text-gray-500 mb-1">Branch</p>
                                    <p className="font-semibold text-gray-900">{bankDetails.branchName}</p>
                                </div>
                            </div>

                            {/* Right Side: UPI & QR Code */}
                            <div className="flex-1 flex flex-col items-start md:items-end gap-6 text-sm">
                                {bankDetails.upiId && (
                                    <div className="text-left md:text-right">
                                        <p className="text-gray-500 mb-1">UPI ID</p>
                                        <p className="font-semibold text-gray-900 flex items-center justify-start md:justify-end gap-2">
                                            {bankDetails.upiId}
                                            <Copy className="w-3 h-3 text-gray-400 cursor-pointer hover:text-blue-600" onClick={() => copyToClipboard(bankDetails.upiId)} />
                                        </p>
                                    </div>
                                )}
                                {bankDetails.qrCode && (
                                    <div className="flex flex-col items-start md:items-end">
                                        <p className="text-gray-500 mb-2">Payment QR Code</p>
                                        <div className="w-48 h-48 bg-white p-2 rounded-lg shadow-sm border border-gray-100">
                                            <img
                                                src={bankDetails.qrCode}
                                                alt="Payment QR Code"
                                                className="w-full h-full object-contain"
                                            />
                                        </div>
                                        <Button
                                            variant="link"
                                            className="text-xs text-blue-600 p-0 h-auto mt-2"
                                            onClick={() => window.open(bankDetails.qrCode, '_blank')}
                                        >
                                            View Full Size
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    label="Total Paid"
                    value={`₹${totalPaid.toLocaleString()}`}
                    subValue="Verified payments"
                    icon={CheckCircle2}
                    highlight={true}
                />
                <StatCard
                    label="Pending / Due"
                    value={`₹${totalPending.toLocaleString()}`}
                    subValue="Outstanding amount"
                    icon={Clock}
                    highlight={false}
                />
                <StatCard
                    label="Total Contract Value"
                    value={`₹${totalContract.toLocaleString()}`}
                    subValue={`${paidPercentage}% paid`}
                    icon={TrendingUp}
                    highlight={true}
                />
            </div>

            {/* Invoices Table */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 overflow-hidden">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Invoices</h2>
                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <Spinner size="lg" className="text-gray-400" />
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">No invoices found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent border-b border-gray-100">
                                    <TableHead className="w-[150px] text-gray-400 font-normal">Invoice</TableHead>
                                    <TableHead className="text-gray-400 font-normal">Project</TableHead>
                                    <TableHead className="text-gray-400 font-normal">Total</TableHead>
                                    <TableHead className="text-gray-400 font-normal">Paid</TableHead>
                                    <TableHead className="text-gray-400 font-normal">Due</TableHead>
                                    <TableHead className="text-gray-400 font-normal">Due Date</TableHead>
                                    <TableHead className="text-gray-400 font-normal">Status</TableHead>
                                    <TableHead className="text-right text-gray-400 font-normal">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {invoices.map((invoice) => {
                                    const paid = invoice.paidAmount || 0;
                                    const due = invoice.amount - paid;
                                    const isPaid = paid >= invoice.amount;

                                    const invoicePayments = payments.filter(p => (p.invoice?._id === invoice._id || p.invoice === invoice._id) && p.status === 'Pending');
                                    const pendingAmount = invoicePayments.reduce((acc, p) => acc + p.amount, 0);
                                    const isFullySubmitted = (paid + pendingAmount) >= invoice.amount;

                                    return (
                                        <TableRow key={invoice._id} className="hover:bg-gray-50 border-gray-50">
                                            <TableCell className="font-medium text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-400">📄</span> {invoice.invoiceNumber}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-gray-500 whitespace-nowrap">{invoice.project?.name || 'N/A'}</TableCell>
                                            <TableCell className="font-bold text-gray-900">₹{invoice.amount.toLocaleString()}</TableCell>
                                            <TableCell className="text-green-600">₹{paid.toLocaleString()}</TableCell>
                                            <TableCell className="text-orange-600 font-medium">₹{due.toLocaleString()}</TableCell>
                                            <TableCell className="text-gray-500 whitespace-nowrap">🗓️ {new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="secondary"
                                                    className={`font-normal ${isPaid
                                                        ? "bg-green-50 text-green-700 hover:bg-green-50"
                                                        : isFullySubmitted
                                                            ? "bg-blue-50 text-blue-700 hover:bg-blue-50"
                                                            : "bg-orange-50 text-orange-700 hover:bg-orange-50"
                                                        }`}
                                                >
                                                    {isPaid ? (
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                    ) : isFullySubmitted ? (
                                                        <Clock className="w-3 h-3 mr-1" />
                                                    ) : (
                                                        <Clock className="w-3 h-3 mr-1" />
                                                    )}
                                                    {isPaid ? 'Paid' : isFullySubmitted ? 'In Review' : (due < invoice.amount && due > 0) ? 'Partial' : invoice.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDownload(invoice._id, invoice.invoiceNumber)}
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        <Download className="w-4 h-4 text-gray-500" />
                                                    </Button>
                                                    {!isPaid && !isFullySubmitted && (
                                                        <Button
                                                            size="sm"
                                                            className="bg-blue-600 hover:bg-blue-700 text-white h-8"
                                                            onClick={() => handleOpenPayment(invoice)}
                                                        >
                                                            Pay Now
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Payment Dialog */}
            <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
                <DialogContent className="max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Make a Payment</DialogTitle>
                        <DialogDescription>
                            Submit your payment details and proof for verification.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedInvoice && (
                        <form onSubmit={handlePaymentSubmit} className="space-y-4 py-4">
                            <div className="p-3 bg-gray-50 rounded-lg text-sm space-y-1">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Invoice:</span>
                                    <span className="font-medium">{selectedInvoice.invoiceNumber}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Total Due:</span>
                                    <span className="font-medium text-orange-600">₹{(selectedInvoice.amount - (selectedInvoice.paidAmount || 0)).toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label>Payment Type</Label>
                                <div className="flex gap-3">
                                    <Button
                                        type="button"
                                        variant={Number(paymentAmount) === (selectedInvoice.amount - (selectedInvoice.paidAmount || 0)) ? "default" : "outline"}
                                        className={Number(paymentAmount) === (selectedInvoice.amount - (selectedInvoice.paidAmount || 0)) ? "bg-blue-600 hover:bg-blue-700" : ""}
                                        onClick={() => setPaymentAmount((selectedInvoice.amount - (selectedInvoice.paidAmount || 0)).toString())}
                                    >
                                        Pay Full Amount
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={Number(paymentAmount) !== (selectedInvoice.amount - (selectedInvoice.paidAmount || 0)) ? "default" : "outline"}
                                        className={Number(paymentAmount) !== (selectedInvoice.amount - (selectedInvoice.paidAmount || 0)) ? "bg-blue-600 hover:bg-blue-700" : ""}
                                        onClick={() => setPaymentAmount("")}
                                    >
                                        Pay Partial
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="amount">Payment Amount (₹)</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    value={paymentAmount}
                                    onChange={(e) => {
                                        const val = Number(e.target.value);
                                        const max = selectedInvoice.amount - (selectedInvoice.paidAmount || 0);
                                        if (val <= max) {
                                            setPaymentAmount(e.target.value);
                                        } else {
                                            toast.error(`Amount cannot exceed ₹${max.toLocaleString()}`);
                                            setPaymentAmount(max.toString());
                                        }
                                    }}
                                    required
                                    min="1"
                                    max={selectedInvoice.amount - (selectedInvoice.paidAmount || 0)}
                                    placeholder="Enter amount"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="method">Payment Method</Label>
                                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                                        <SelectItem value="Stripe">Stripe</SelectItem>
                                        <SelectItem value="PayPal">PayPal</SelectItem>
                                        <SelectItem value="Cash">Cash</SelectItem>
                                        <SelectItem value="UPI">UPI</SelectItem>
                                    </SelectContent>
                                </Select>

                                {paymentMethod === "Bank Transfer" && bankDetails && (
                                    <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-md text-sm text-blue-900 space-y-1">
                                        <p className="font-semibold mb-1">Bank Details for Transfer:</p>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                            <span>Bank:</span> <span className="font-medium">{bankDetails.bankName}</span>
                                            <span>Account:</span> <span className="font-medium select-all">{bankDetails.accountNumber}</span>
                                            <span>IFSC:</span> <span className="font-medium select-all">{bankDetails.ifscCode}</span>
                                            {bankDetails.upiId && (
                                                <><span>UPI:</span> <span className="font-medium select-all">{bankDetails.upiId}</span></>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="txnId">Transaction ID / Reference No.</Label>
                                <Input
                                    id="txnId"
                                    value={transactionId}
                                    onChange={(e) => setTransactionId(e.target.value)}
                                    placeholder="e.g. UPI/UTR Number"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="proof">Upload Proof (Screenshot/PDF)</Label>
                                <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition cursor-pointer relative">
                                    <Input
                                        id="proof"
                                        type="file"
                                        accept="image/*,application/pdf"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        required
                                    />
                                    <div className="flex flex-col items-center gap-2 pointer-events-none">
                                        <Upload className="w-5 h-5 text-gray-400" />
                                        <span className="text-sm text-gray-500">
                                            {proofFile ? proofFile.name : "Click to upload file"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">Notes (Optional)</Label>
                                <Textarea
                                    id="notes"
                                    value={paymentNotes}
                                    onChange={(e) => setPaymentNotes(e.target.value)}
                                    placeholder="Any additional details..."
                                />
                            </div>

                            <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => setIsPaymentOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
                                    {isSubmitting ? (
                                        <>
                                            <Spinner size="sm" className="mr-2" /> Submitting...
                                        </>
                                    ) : "Submit Payment"}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
