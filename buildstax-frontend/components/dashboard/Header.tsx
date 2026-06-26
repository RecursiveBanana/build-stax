"use client";

import { Search, Bell, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MobileSidebar } from "@/components/dashboard/MobileSidebar";
import axios from "axios";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";

export function Header() {

    return (
        <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between sticky top-0 z-40">
            <div className="flex items-center gap-4 flex-1">
                <MobileSidebar />
                <div className="relative w-96 hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                        placeholder="Search projects, documents..."
                        className="pl-10 border-0 bg-slate-50 focus-visible:ring-0 text-slate-900 placeholder:text-slate-400"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">


                <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                    <UserMenu />
                </div>
            </div>
        </header>
    );
}

function UserMenu() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const fetchUser = async () => {
            const token = Cookies.get("token");
            if (!token) return;
            try {
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUser(response.data);
            } catch (error) {
                // Silently fail for auth errors (401/403) as user may not be logged in
                if (axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
                    // User not authenticated, ignore
                } else {
                    console.error("Failed to fetch user", error);
                }
            }
        };
        fetchUser();
    }, []);

    const getInitials = (name: string) => {
        return name
            ?.split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2) || "U";
    };

    if (!user) return null;

    return (
        <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 bg-slate-900 text-white">
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium text-slate-700">{user.name}</span>
        </div>
    );
}
