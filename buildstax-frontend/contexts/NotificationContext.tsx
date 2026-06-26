"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

interface Notification {
    _id: string;
    type: string;
    message: string;
    isRead: boolean;
    createdAt: string;
}

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    isLoading: boolean;
    fetchNotifications: () => Promise<void>;
    markAllRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = async () => {
        const token = Cookies.get("token");
        if (!token) {
            setIsLoading(false);
            return;
        }
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/notifications`, config);
            setNotifications(res.data);
        } catch (error) {
            // Silently fail for auth errors (401/403) as user may not be logged in
            if (axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
                // User not authenticated, ignore
            } else {
                console.error("Failed to fetch notifications", error);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const markAllRead = async () => {
        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/notifications/read-all`, {}, config);
            // Optimistic update or refetch
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            await fetchNotifications();
        } catch (error) {
            console.error("Failed to mark read");
        }
    };

    useEffect(() => {
        fetchNotifications();

        // Polling every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, isLoading, fetchNotifications, markAllRead }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotification() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error("useNotification must be used within a NotificationProvider");
    }
    return context;
}
