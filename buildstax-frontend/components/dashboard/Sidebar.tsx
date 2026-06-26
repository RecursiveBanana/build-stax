"use client";

import Image from "next/image";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Cookies from "js-cookie";
import { toast } from "sonner";
import {
    LayoutDashboard,
    FolderOpen,
    CheckCircle,
    MessageSquare,
    CreditCard,
    FileText,
    Bell,
    User,
    LogOut,
    ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { useNotification } from "@/contexts/NotificationContext";

const sidebarItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: FolderOpen, label: "Projects", href: "/dashboard/projects" },
    { icon: CheckCircle, label: "Milestones", href: "/dashboard/milestones" },
    { icon: MessageSquare, label: "Messages", href: "/dashboard/messages" },
    { icon: CreditCard, label: "Payments", href: "/dashboard/payments" },
    { icon: Bell, label: "Notifications", href: "/dashboard/notifications" },
    { icon: User, label: "Profile", href: "/dashboard/profile" },
];

export function Sidebar({ isCollapsed, toggleCollapse }: { isCollapsed?: boolean; toggleCollapse?: () => void }) {
    const pathname = usePathname();
    const router = useRouter();
    const { unreadCount } = useNotification();

    const handleLogout = () => {
        Cookies.remove("token");
        Cookies.remove("role");
        toast.success("Logged out successfully");
        router.push("/login");
    };

    return (
        <aside className={cn(
            "bg-slate-900 text-slate-400 border-r border-slate-800 hidden md:flex flex-col h-screen fixed left-0 top-0 overflow-y-auto z-50 transition-all duration-300",
            isCollapsed ? "w-20" : "w-64"
        )}>
            <div className="p-6">
                <div className={cn("flex items-center gap-2 mb-8 text-white", isCollapsed && "justify-center")}>
                    <div className="relative w-10 h-10 flex items-center justify-center flex-shrink-0 bg-white rounded-xl p-1.5 shadow-lg shadow-indigo-500/20">
                        <Image
                            src="/logo/logo-new.webp"
                            alt="Buildstax"
                            width={32}
                            height={32}
                            className="object-contain"
                        />
                    </div>
                    {!isCollapsed && <span className="text-xl font-bold">Buildstax</span>}
                </div>

                <nav className="space-y-1">
                    {sidebarItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all relative group",
                                    isActive
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                        : "hover:bg-slate-800 hover:text-white",
                                    isCollapsed && "justify-center px-2"
                                )}
                                title={isCollapsed ? item.label : undefined}
                            >
                                <item.icon className={cn("w-5 h-5 flex-shrink-0 transition-colors", isActive ? "text-white" : "group-hover:text-white text-slate-400")} />
                                {!isCollapsed && (
                                    <div className="flex-1 flex items-center justify-between">
                                        <span>{item.label}</span>
                                        {item.label === "Notifications" && unreadCount > 0 && (
                                            <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                                                {unreadCount > 9 ? "9+" : unreadCount}
                                            </span>
                                        )}
                                    </div>
                                )}
                                {isCollapsed && item.label === "Notifications" && unreadCount > 0 && (
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900"></span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto p-4 border-t border-slate-800 space-y-2">
                <Button
                    variant="ghost"
                    onClick={toggleCollapse}
                    className={cn(
                        "w-full text-slate-400 hover:text-white hover:bg-slate-800 gap-3",
                        isCollapsed ? "justify-center px-0" : "justify-start"
                    )}
                >
                    <ChevronLeft className={cn("w-5 h-5 transition-transform", isCollapsed && "rotate-180")} />
                    {!isCollapsed && "Collapse"}
                </Button>

                <Button
                    variant="ghost"
                    onClick={handleLogout}
                    className={cn(
                        "w-full text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-3",
                        isCollapsed ? "justify-center px-0" : "justify-start"
                    )}
                    title={isCollapsed ? "Log Out" : undefined}
                >
                    <LogOut className="w-5 h-5 flex-shrink-0" />
                    {!isCollapsed && "Log Out"}
                </Button>
            </div>
        </aside>
    );
}
