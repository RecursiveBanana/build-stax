"use client";

import { Search, Bell, Menu } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarContent } from "@/components/admin/AdminSidebar";
import axios from "axios";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";

export function AdminHeader() {
    const [isOpen, setIsOpen] = useState(false);

    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return (
            <header className="h-16 border-b border-slate-200 bg-white px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 md:hidden">
                <div className="flex items-center gap-4 flex-1">
                    <Button variant="ghost" size="icon" className="md:hidden hover:bg-transparent">
                        <Menu className="w-5 h-5 text-slate-600" />
                    </Button>
                    <div className="relative w-96 hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input
                            placeholder="Search projects, clients..."
                            className="pl-10 border-0 bg-slate-50 focus-visible:ring-0 text-slate-900 placeholder:text-slate-400"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <AdminUserMenu />
                </div>
            </header>
        );
    }

    return (
        <header className="h-16 border-b border-slate-200 bg-white px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 md:hidden">
            <div className="flex items-center gap-4 flex-1">
                <Sheet open={isOpen} onOpenChange={setIsOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="md:hidden hover:bg-transparent">
                            <Menu className="w-5 h-5 text-slate-600" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 border-r border-slate-800 bg-slate-900 w-64">
                        <SidebarContent onNavigate={() => setIsOpen(false)} />
                    </SheetContent>
                </Sheet>

                <div className="relative w-96 hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                        placeholder="Search projects, clients..."
                        className="pl-10 border-0 bg-slate-50 focus-visible:ring-0 text-slate-900 placeholder:text-slate-400"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <AdminUserMenu />
            </div>
        </header >
    );
}

function AdminUserMenu() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = Cookies.get("token");
                if (!token) return;
                // Assuming same endpoint works for admin or similar
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUser(response.data);
            } catch (error) {
                console.error("Failed to fetch admin user");
            }
        };
        fetchUser();
    }, []);

    if (!user) return null;

    return (
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs ring-2 ring-white shadow-sm">
                {user.name?.substring(0, 2).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-slate-700 hidden md:block">{user.name}</span>
        </div>
    );
}
