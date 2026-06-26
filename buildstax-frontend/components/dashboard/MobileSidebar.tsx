"use client";

import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, LayoutDashboard, FolderOpen, CheckCircle, MessageSquare, CreditCard, Bell, User } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useNotification } from "@/contexts/NotificationContext";
import Image from "next/image";

const sidebarItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Projects", href: "/dashboard/projects", icon: FolderOpen },
    { label: "Milestones", href: "/dashboard/milestones", icon: CheckCircle },
    { label: "Messages", href: "/dashboard/messages", icon: MessageSquare },
    { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/profile", icon: User },
];

export function MobileSidebar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const { unreadCount } = useNotification();

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden hover:bg-transparent">
                    <Menu className="w-5 h-5 text-slate-500" />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-slate-900 border-r border-slate-800 w-64">
                {/* Hidden Title for Accessibility */}
                <SheetTitle className="sr-only">Mobile Navigation Menu</SheetTitle>

                <div className="p-6">
                    <div className="flex items-center gap-2 mb-8 text-white">
                        <div className="relative w-10 h-10 flex items-center justify-center flex-shrink-0 bg-white rounded-xl p-1.5 shadow-lg shadow-indigo-500/20">
                            <Image
                                src="/logo/logo-new.webp"
                                alt="Buildstax"
                                width={32}
                                height={32}
                                className="object-contain"
                            />
                        </div>
                        <span className="text-xl font-bold">Buildstax</span>
                    </div>

                    <nav className="space-y-1">
                        {sidebarItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setOpen(false)}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    )}
                                >
                                    <item.icon className={cn("w-5 h-5 flex-shrink-0 transition-colors", isActive ? "text-white" : "text-slate-400")} />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span>{item.label}</span>
                                        {item.label === "Notifications" && unreadCount > 0 && (
                                            <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                                                {unreadCount > 9 ? "9+" : unreadCount}
                                            </span>
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </SheetContent>
        </Sheet>
    );
}
