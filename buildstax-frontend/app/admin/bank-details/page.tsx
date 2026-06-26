"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building2, Save } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import Cookies from "js-cookie";

export default function BankDetailsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        accountName: "",
        accountNumber: "",
        bankName: "",
        ifscCode: "",
        branchName: "",
        upiId: "",
    });
    const [qrCodeFile, setQrCodeFile] = useState<File | null>(null);
    const [currentQrCode, setCurrentQrCode] = useState<string | null>(null);

    useEffect(() => {
        fetchBankDetails();
    }, []);

    const fetchBankDetails = async () => {
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data.bankDetails) {
                setFormData({
                    accountName: res.data.bankDetails.accountName || "",
                    accountNumber: res.data.bankDetails.accountNumber || "",
                    bankName: res.data.bankDetails.bankName || "",
                    ifscCode: res.data.bankDetails.ifscCode || "",
                    branchName: res.data.bankDetails.branchName || "",
                    upiId: res.data.bankDetails.upiId || "",
                });
                if (res.data.bankDetails.qrCode) {
                    setCurrentQrCode(res.data.bankDetails.qrCode);
                }
            }
        } catch (error) {
            console.error("Failed to fetch bank details", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setQrCodeFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const token = Cookies.get("token");

            // Update text details
            const payload = { ...formData };
            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/users/profile/bank-details`,
                { bankDetails: payload },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // Upload QR code if present
            if (qrCodeFile) {
                const formDataFile = new FormData();
                formDataFile.append("qrCode", qrCodeFile);
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_URL}/users/profile/bank-details/qr`,
                    formDataFile,
                    { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } }
                );
            }

            toast.success("Bank details updated successfully");
            // Refresh to show new QR if uploaded
            if (qrCodeFile) fetchBankDetails();
            setQrCodeFile(null);

        } catch (error) {
            console.error("Failed to update bank details", error);
            toast.error("Failed to update bank details");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto py-8 max-w-2xl">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-100 rounded-lg">
                    <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Bank Account Details</h1>
                    <p className="text-gray-500">Manage your bank details for client payments.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Receive Payments</CardTitle>
                    <CardDescription>
                        These details will be shown to clients in their payment dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="accountName">Account Holder Name</Label>
                                <Input
                                    id="accountName"
                                    name="accountName"
                                    placeholder="e.g. Buildstax Solutions Pvt Ltd"
                                    value={formData.accountName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="accountNumber">Account Number</Label>
                                <Input
                                    id="accountNumber"
                                    name="accountNumber"
                                    placeholder="Enter account number"
                                    value={formData.accountNumber}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bankName">Bank Name</Label>
                                    <Input
                                        id="bankName"
                                        name="bankName"
                                        placeholder="e.g. HDFC Bank"
                                        value={formData.bankName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="ifscCode">IFSC Code</Label>
                                    <Input
                                        id="ifscCode"
                                        name="ifscCode"
                                        placeholder="e.g. HDFC0001234"
                                        value={formData.ifscCode}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="branchName">Branch Name</Label>
                                <Input
                                    id="branchName"
                                    name="branchName"
                                    placeholder="e.g. Koramangala, Bangalore"
                                    value={formData.branchName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="upiId">UPI ID</Label>
                                <Input
                                    id="upiId"
                                    name="upiId"
                                    placeholder="e.g. buildstax@hdfcbank"
                                    value={formData.upiId}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="qrCode">QR Code</Label>
                                <div className="flex items-start gap-4">
                                    {currentQrCode && (
                                        <div className="w-24 h-24 border rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                                            <img
                                                src={currentQrCode}
                                                alt="Current QR Code"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <Input
                                            id="qrCode"
                                            name="qrCode"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="cursor-pointer"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Upload a QR code image to be displayed to clients.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
                                {isLoading ? (
                                    "Saving..."
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Details
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
