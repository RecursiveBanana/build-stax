"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Bell, Info, AlertTriangle, CheckCircle2, XCircle, Send, UploadCloud, FileDown, Mail, Trash2, Pencil } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";

const notifications = [];

export default function AdminNotificationsPage() {
    const [open, setOpen] = useState(false);
    const [previewType, setPreviewType] = useState("Info");
    const [previewTitle, setPreviewTitle] = useState("");
    const [previewMessage, setPreviewMessage] = useState("");
    const [targetAudience, setTargetAudience] = useState("all");
    const [sending, setSending] = useState(false);
    const [notificationsList, setNotificationsList] = useState<any[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState<string | null>(null);
    const [notificationToDelete, setNotificationToDelete] = useState<string | null>(null);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/notifications/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data && res.data.notifications) {
                setNotificationsList(res.data.notifications);
            } else if (Array.isArray(res.data)) {
                setNotificationsList(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        }
    };

    const handleOpenCreate = () => {
        setIsEditing(false);
        setCurrentId(null);
        setPreviewTitle("");
        setPreviewMessage("");
        setPreviewType("Info");
        setTargetAudience("all");
        setOpen(true);
    };

    const handleEdit = (notification: any) => {
        setIsEditing(true);
        setCurrentId(notification._id);
        setPreviewTitle(notification.title);
        setPreviewMessage(notification.message);
        // Map backend type back to UI type if needed
        let type = "Info";
        if (notification.type === "WARNING") type = "Warning";
        else if (notification.type === "SUCCESS") type = "Success";
        else if (notification.type === "ERROR") type = "Error";

        setPreviewType(type);
        setTargetAudience(notification.audience || "all");
        setOpen(true);
    };

    const handleDeleteClick = (id: string) => {
        setNotificationToDelete(id);
    };

    const confirmDelete = async () => {
        if (!notificationToDelete) return;

        try {
            const token = Cookies.get("token");
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/notifications/${notificationToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Notification deleted successfully");
            fetchNotifications();
        } catch (error) {
            console.error("Failed to delete notification", error);
            toast.error("Failed to delete notification");
        } finally {
            setNotificationToDelete(null);
        }
    };

    // Cold Mailing State
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [csvSubject, setCsvSubject] = useState("");
    const [csvMessage, setCsvMessage] = useState("Hi {{name}},\n\n");

    const handleDownloadTemplate = () => {
        const csvContent = "data:text/csv;charset=utf-8,name,email\nJohn Doe,john@example.com";
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setCsvFile(e.target.files[0]);
        }
    };

    const handleCsvSend = async () => {
        if (!csvFile || !csvSubject || !csvMessage) {
            toast.error("Please provide a CSV file, subject, and message");
            return;
        }

        setSending(true);
        try {
            const token = Cookies.get("token");
            const formData = new FormData();
            formData.append("file", csvFile);
            formData.append("subject", csvSubject);
            formData.append("message", csvMessage);

            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/notifications/csv-campaign`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            toast.success(res.data.message);
            // Reset form
            setCsvFile(null);
            setCsvSubject("");
            setCsvMessage("Hi {{name}},\n\n");

            // Reset file input value manually if needed, or rely on key reset. 
            // Ideally we use a ref for file input but state is okay for now.

        } catch (error: any) {
            console.error("CSV Campaign failed", error);
            const errMsg = error.response?.data?.message || "Failed to send campaign";
            toast.error(errMsg);
        } finally {
            setSending(false);
        }
    };

    const handleSend = async () => {
        if (!previewTitle || !previewMessage) {
            toast.error("Please fill in all fields");
            return;
        }

        setSending(true);
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const typeToSend = previewType === 'Info' ? 'SYSTEM' : previewType.toUpperCase();

            const payload = {
                title: previewTitle,
                message: previewMessage,
                type: typeToSend,
                audience: targetAudience
            };

            if (isEditing && currentId) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/notifications/${currentId}`, payload, config);
                toast.success("Notification updated successfully");
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/notifications/broadcast`, payload, config);
                toast.success(`Broadcasting initiated!`);
            }

            setOpen(false);
            fetchNotifications();

            // Reset form
            setPreviewTitle("");
            setPreviewMessage("");
            setPreviewType("Info");
            setTargetAudience("all");
            setIsEditing(false);
            setCurrentId(null);

        } catch (error: any) {
            console.error("Broadcast/Update failed", error);
            const errMsg = error.response?.data?.message || "Failed to save notification";
            toast.error(errMsg);
        } finally {
            setSending(false);
        }
    };

    const getIconForType = (type: string) => {
        switch (type) {
            case "Warning": return <AlertTriangle className="w-5 h-5 text-orange-500" />;
            case "Success": return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case "Error": return <XCircle className="w-5 h-5 text-red-500" />;
            default: return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">System Notifications</h1>
                <p className="text-gray-500">Manage and send alerts to your users, clients, and team.</p>
            </div>

            <Tabs defaultValue="system" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-8">
                    <TabsTrigger value="system">System Notifications</TabsTrigger>
                    <TabsTrigger value="cold-email">Cold Mailing</TabsTrigger>
                </TabsList>

                <TabsContent value="system">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <h2 className="text-lg font-bold text-gray-900 min-w-[100px]">History</h2>

                            <div className="flex flex-col sm:flex-row w-full lg:w-auto items-center gap-4">
                                <div className="relative flex-1 sm:w-80">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Search notifications..."
                                        className="pl-10 border-gray-200"
                                    />
                                </div>

                                <Dialog open={open} onOpenChange={setOpen}>
                                    <DialogTrigger asChild>
                                        <Button
                                            className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                                            onClick={handleOpenCreate}
                                        >
                                            <Send className="w-4 h-4 mr-2" /> Send Notification
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[600px]">
                                        <DialogHeader>
                                            <DialogTitle>{isEditing ? "Edit Notification" : "Send New Notification"}</DialogTitle>
                                            <DialogDescription>
                                                {isEditing ? "Update the notification details." : "Create and send a notification to your users."}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-6 py-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Target Audience</Label>
                                                    <Select value={targetAudience} onValueChange={setTargetAudience}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select audience" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">All Users</SelectItem>
                                                            <SelectItem value="clients">Clients Only</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Type</Label>
                                                    <Select
                                                        value={previewType}
                                                        onValueChange={setPreviewType}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Notification type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Info">Info</SelectItem>
                                                            <SelectItem value="Success">Success</SelectItem>
                                                            <SelectItem value="Warning">Warning</SelectItem>
                                                            <SelectItem value="Error">Error</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Title</Label>
                                                <Input
                                                    placeholder="Notification title"
                                                    value={previewTitle}
                                                    onChange={(e) => setPreviewTitle(e.target.value)}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Message</Label>
                                                <Textarea
                                                    placeholder="Type your message here..."
                                                    className="h-24"
                                                    value={previewMessage}
                                                    onChange={(e) => setPreviewMessage(e.target.value)}
                                                />
                                            </div>

                                            {/* Preview Section */}
                                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                                                <Label className="text-xs text-gray-500 mb-2 block uppercase">Preview</Label>
                                                <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm flex gap-3">
                                                    <div className="mt-1">
                                                        {getIconForType(previewType)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900 text-sm">
                                                            {previewTitle || "Notification Title"}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {previewMessage || "Your message description will appear here."}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setOpen(false)} disabled={sending}>Cancel</Button>
                                            <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700" disabled={sending}>
                                                {sending ? (
                                                    <>
                                                        <Spinner size="sm" className="mr-2" /> {isEditing ? "Saving..." : "Sending..."}
                                                    </>
                                                ) : (
                                                    isEditing ? "Update Notification" : "Send Notification"
                                                )}
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                                        <TableHead className="w-[300px] text-gray-500 font-medium">Title</TableHead>
                                        <TableHead className="text-gray-500 font-medium">Audience</TableHead>
                                        <TableHead className="text-gray-500 font-medium">Type</TableHead>
                                        <TableHead className="text-gray-500 font-medium">Date</TableHead>
                                        <TableHead className="text-gray-500 font-medium">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {notificationsList.length === 0 ? (
                                        <TableRow key="no-notifications">
                                            <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                                No notifications found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        notificationsList.map((notification) => (
                                            <TableRow key={notification._id} className="hover:bg-gray-50">
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg bg-gray-50`}>
                                                            {getIconForType(notification.type)}
                                                        </div>
                                                        <span className="font-medium text-gray-900">{notification.title}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-gray-600">{notification.audience}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="font-normal border-gray-200">
                                                        {notification.type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-gray-600">
                                                    {notification.createdAt ? new Date(notification.createdAt).toLocaleDateString() : "-"}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                            onClick={() => handleEdit(notification)}
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                            onClick={() => handleDeleteClick(notification._id)}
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
                </TabsContent>

                <TabsContent value="cold-email">
                    <div className="grid gap-8 md:grid-cols-3">
                        <div className="md:col-span-2 space-y-6">
                            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-base font-semibold">1. Upload Recipient CSV</Label>
                                        <Button variant="outline" size="sm" onClick={handleDownloadTemplate} className="h-8 text-xs">
                                            <FileDown className="w-3 h-3 mr-2" />
                                            Download Template
                                        </Button>
                                    </div>
                                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 transition-colors hover:border-blue-400 bg-gray-50/50">
                                        <div className="flex flex-col items-center justify-center text-center gap-3">
                                            <div className="p-3 bg-white rounded-full shadow-sm ring-1 ring-gray-100">
                                                <UploadCloud className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {csvFile ? csvFile.name : "Click to upload or drag and drop"}
                                                </p>
                                                <p className="text-xs text-gray-500">CSV file with 'name' and 'email' columns</p>
                                            </div>
                                            <Input
                                                id="csv-upload"
                                                type="file"
                                                accept=".csv"
                                                className="hidden"
                                                onChange={handleCsvUpload}
                                            />
                                            <Button variant="secondary" size="sm" onClick={() => document.getElementById('csv-upload')?.click()}>
                                                Select File
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Label className="text-base font-semibold">2. Compose Email</Label>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Subject Line</Label>
                                            <Input
                                                placeholder="e.g., Exclusive Invitation for {{name}}"
                                                value={csvSubject}
                                                onChange={(e) => setCsvSubject(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Message Body</Label>
                                            <Textarea
                                                placeholder="Type your message here..."
                                                className="min-h-[200px] font-mono text-sm leading-relaxed"
                                                value={csvMessage}
                                                onChange={(e) => setCsvMessage(e.target.value)}
                                            />
                                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                                <Info className="w-3 h-3" />
                                                Use <span className="font-mono bg-gray-100 px-1 rounded text-gray-900">{"{{name}}"}</span> to dynamically insert recipient's name.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button
                                        onClick={handleCsvSend}
                                        className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto min-w-[150px]"
                                        disabled={sending}
                                    >
                                        {sending ? (
                                            <>
                                                <Spinner size="sm" className="mr-2" /> Sending...
                                            </>
                                        ) : (
                                            <>
                                                <Mail className="w-4 h-4 mr-2" /> Send Campaign
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                                <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                                    <Info className="w-4 h-4" />
                                    How it works
                                </h3>
                                <ul className="space-y-3 text-sm text-blue-800/80">
                                    <li className="flex gap-2">
                                        <span className="font-bold text-blue-600">1.</span>
                                        Prepare a CSV file with "name" and "email" columns.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-bold text-blue-600">2.</span>
                                        Upload the file. We process it securely in memory.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-bold text-blue-600">3.</span>
                                        Write your email. Use <code>{`{{name}}`}</code> placeholder.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-bold text-blue-600">4.</span>
                                        Click send. We dispatch emails individually via SMTP.
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                                <h3 className="font-semibold text-gray-900 mb-4">Privacy Note</h3>
                                <p className="text-sm text-gray-500 leading-relaxed">
                                    Recipient data from your CSV file is <strong>never stored</strong> in our database.
                                    It is processed temporarily in memory solely for the purpose of sending these emails and is discarded immediately after.
                                </p>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

            <AlertDialog open={!!notificationToDelete} onOpenChange={(open) => !open && setNotificationToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the notification.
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
