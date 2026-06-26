"use client";

import Image from "next/image";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Cookies from "js-cookie";
import { toast } from "sonner";
import axios from "axios";
import { useState, useEffect } from "react";
import {
    LayoutDashboard,
    Users,
    FolderOpen,
    CheckSquare,
    MessageSquare,
    MessageCircle, // Added for Messages
    CreditCard,
    FileText,
    Search,
    Bell,
    Clock,
    User,
    Building2,
    Settings,
    LogOut,
    Receipt,
    Star // Added for Testimonials
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const mainItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
    { icon: MessageCircle, label: "Messages", href: "/admin/messages" }, // Added Messages
    { icon: Users, label: "Clients", href: "/admin/clients" },
    { icon: FolderOpen, label: "Projects", href: "/admin/projects" },
    { icon: FileText, label: "Blogs", href: "/admin/blogs" },
    { icon: Star, label: "Testimonials", href: "/admin/testimonials" },
    { icon: CheckSquare, label: "Tasks", href: "/admin/tasks" },
    { icon: MessageSquare, label: "Inquiries", href: "/admin/inquiries" },
];

const managementItems = [
    { icon: Receipt, label: "Invoices", href: "/admin/invoices" }, // Added Invoices
    { icon: CreditCard, label: "Payments", href: "/admin/payments" },
    { icon: Search, label: "Research", href: "/admin/research" },
];

const systemItems = [
    { icon: Bell, label: "Notifications", href: "/admin/notifications" },
    { icon: Building2, label: "Bank Details", href: "/admin/bank-details" },
];



export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
    const pathname = usePathname();
    const router = useRouter();


    const handleLogout = () => {
        Cookies.remove("token");
        Cookies.remove("role");
        toast.success("Logged out successfully");
        router.push("/login");
    };

    const NavItem = ({ item }: { item: any }) => {
        const isActive = pathname === item.href;
        return (
            <Link
                href={item.href}
                onClick={onNavigate}
                className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all mb-1 relative group",
                    isActive
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                )}
            >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 flex items-center justify-between">
                    <span>{item.label}</span>

                </div>
            </Link>
        );
    };

    return (
        <div className="flex flex-col h-full bg-slate-900 text-slate-400">
            {/* Logo */}
            <div className="p-6">
                <div className="flex items-center gap-3 text-white mb-2">
                    <div className="relative w-10 h-10 flex items-center justify-center bg-white rounded-xl p-1.5 shadow-lg shadow-indigo-500/20">
                        <Image
                            src="/logo/logo-new.webp"
                            alt="Buildstax Logo"
                            width={32}
                            height={32}
                            className="object-contain"
                        />
                    </div>
                    <div>
                        <span className="text-xl font-bold block leading-none">Buildstax</span>
                        <span className="text-xs text-slate-500 font-medium">Admin Dashboard</span>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 px-4 space-y-8 overflow-y-auto">
                <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
                        Main
                    </h3>
                    <nav>
                        {mainItems.map((item) => (
                            <NavItem key={item.href} item={item} />
                        ))}
                    </nav>
                </div>

                <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
                        Management
                    </h3>
                    <nav>
                        {managementItems.map((item) => (
                            <NavItem key={item.href} item={item} />
                        ))}
                    </nav>
                </div>

                <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
                        System
                    </h3>
                    <nav>
                        {systemItems.map((item) => (
                            <NavItem key={item.href} item={item} />
                        ))}
                    </nav>
                </div>
            </div>

            {/* Admin User Profile */}
            <div className="p-4 border-t border-[#1E293B]/50 mt-auto">
                <UserProfile />
            </div>
        </div>
    );
}

function UserProfile() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const fetchUser = async () => {
            // Avoid double fetch if cached in context in future, but fine for now
            try {
                const token = Cookies.get("token");
                if (token) {
                    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setUser(response.data);
                }
            } catch (error) {
                // Silent fail
            }
        };
        fetchUser();
    }, []);

    if (!user) {
        // Hydration mismatch avoidance or loading state
        return (
            <div className="flex items-center gap-3 px-2 mb-4 animate-pulse">
                <div className="w-9 h-9 bg-[#1E293B] rounded-full"></div>
                <div className="flex-1 space-y-2">
                    <div className="h-3 bg-[#1E293B] rounded w-20"></div>
                    <div className="h-2 bg-[#1E293B] rounded w-24"></div>
                </div>
            </div>
        )
    }

    return (
        <>
            <div className="flex items-center gap-3 px-2 mb-4">
                <Avatar className="w-9 h-9 bg-[#1E293B] text-white">
                    <AvatarFallback className="bg-[#1E293B]">{user.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{user.name}</div>
                    <div className="text-xs text-gray-500 truncate">{user.email}</div>
                </div>
            </div>

            <button
                onClick={() => {
                    Cookies.remove("token");
                    Cookies.remove("role");
                    toast.success("Logged out successfully");
                    window.location.href = "/login";
                }}
                className="flex items-center gap-3 px-2 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-[#1E293B]/50 rounded-lg transition-colors w-full text-left"
            >
                <LogOut className="w-4 h-4" />
                Sign Out
            </button>
        </>
    );
}

export function AdminSidebar() {
    return (
        <aside className="w-64 border-r border-[#1E293B]/50 hidden md:flex flex-col h-screen fixed left-0 top-0 overflow-y-auto z-50 bg-[#0B1121]">
            <SidebarContent />
        </aside>
    );
}
