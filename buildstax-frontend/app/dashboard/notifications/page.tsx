"use client";

import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/components/dashboard/NotificationItem";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { formatDistanceToNow } from "date-fns";
import { useNotification } from "@/contexts/NotificationContext";

export default function NotificationsPage() {
    const { notifications, isLoading, markAllRead, unreadCount } = useNotification();

    const handleMarkAllRead = async () => {
        await markAllRead();
        toast.success("All notifications marked as read");
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Notifications</h1>
                    <p className="text-gray-500">You have {unreadCount} unread notifications</p>
                </div>
                <Button variant="outline" className="border-gray-200" onClick={handleMarkAllRead}>
                    Mark All Read
                </Button>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <Spinner size="lg" className="text-gray-400" />
                </div>
            ) : notifications.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No notifications yet.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
                    {notifications.map((notification) => (
                        <NotificationItem
                            key={notification._id}
                            type={
                                notification.type === 'PAYMENT' ? 'payment' :
                                    notification.type === 'MESSAGE' ? 'message' :
                                        notification.type === 'PROJECT_UPDATE' ? 'document' :
                                            'success'
                            }
                            title={
                                notification.type === 'PAYMENT' ? 'Payment Update' :
                                    notification.type === 'MESSAGE' ? 'New Message' :
                                        notification.type === 'PROJECT_UPDATE' ? 'Project Update' :
                                            'Notification'
                            }
                            description={notification.message}
                            time={formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                            isUnread={!notification.isRead}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
