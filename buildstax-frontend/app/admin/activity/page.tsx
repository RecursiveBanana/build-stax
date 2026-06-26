"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { format } from "date-fns";
import { Activity, User, FileText, CheckCircle2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface ActivityLog {
    _id: string;
    user: {
        _id: string;
        name: string;
        email: string;
        role: string;
    };
    action: string;
    entity: string;
    details: string;
    createdAt: string;
}

export default function ActivityPage() {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/activity`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLogs(res.data);
        } catch (error) {
            console.error("Failed to fetch activity logs");
        } finally {
            setLoading(false);
        }
    };

    const getActionIcon = (action: string) => {
        if (action.includes("LOGIN")) return <User className="w-4 h-4 text-blue-500" />;
        if (action.includes("CREATE")) return <FileText className="w-4 h-4 text-green-500" />;
        if (action.includes("UPDATE")) return <Activity className="w-4 h-4 text-orange-500" />;
        if (action.includes("COMPLETE")) return <CheckCircle2 className="w-4 h-4 text-purple-500" />;
        return <Activity className="w-4 h-4 text-gray-500" />;
    };

    const getActionColor = (action: string) => {
        if (action.includes("LOGIN")) return "bg-blue-50 text-blue-700 border-blue-100";
        if (action.includes("CREATE")) return "bg-green-50 text-green-700 border-green-100";
        if (action.includes("UPDATE")) return "bg-orange-50 text-orange-700 border-orange-100";
        if (action.includes("COMPLETE")) return "bg-purple-50 text-purple-700 border-purple-100";
        return "bg-gray-50 text-gray-700 border-gray-100";
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <Spinner size="lg" className="text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto p-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Activity Log</h1>
                <p className="text-gray-500">Track all user actions and system events.</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-3 font-medium">User</th>
                                <th className="px-6 py-3 font-medium">Action</th>
                                <th className="px-6 py-3 font-medium">Details</th>
                                <th className="px-6 py-3 font-medium">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                        No activity recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={`https://ui-avatars.com/api/?name=${log.user?.name || 'Unknown'}`} />
                                                    <AvatarFallback>{log.user?.name?.charAt(0) || '?'}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium text-gray-900">{log.user?.name}</div>
                                                    <div className="text-xs text-gray-500">{log.user?.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-medium ${getActionColor(log.action)}`}>
                                                {getActionIcon(log.action)}
                                                {log.action}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-600">
                                                <span className="font-medium text-gray-900 mr-2">{log.entity}:</span>
                                                {log.details}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                            {format(new Date(log.createdAt), "MMM d, yyyy h:mm a")}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
