"use client";

import { useState } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { cn } from "@/lib/utils";

export function DashboardLayoutClient({ children }: { children: React.ReactNode }) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50/50">
            <Sidebar isCollapsed={isCollapsed} toggleCollapse={() => setIsCollapsed(!isCollapsed)} />
            <div className={cn(
                "transition-all duration-300",
                isCollapsed ? "md:pl-20" : "md:pl-64"
            )}>
                <div className="block md:hidden">
                    <Header />
                </div>
                <main className="p-8 max-w-7xl mx-auto">{children}</main>
            </div>
        </div>
    );
}
