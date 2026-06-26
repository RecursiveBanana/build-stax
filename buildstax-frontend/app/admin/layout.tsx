import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

import { NotificationProvider } from "@/contexts/NotificationContext";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <NotificationProvider>
            <div className="min-h-screen bg-slate-50">
                <AdminSidebar />
                <div className="md:pl-64 transition-all duration-300">
                    <AdminHeader />
                    <main className="p-8 max-w-7xl mx-auto">{children}</main>
                </div>
            </div>
        </NotificationProvider>
    );
}
