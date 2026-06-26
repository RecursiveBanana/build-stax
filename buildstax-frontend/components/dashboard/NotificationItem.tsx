import { CheckCircle2, MessageSquare, CreditCard, FileText, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
    type: "success" | "payment" | "message" | "document";
    title: string;
    description: string;
    time: string;
    isUnread?: boolean;
}

export function NotificationItem({
    type,
    title,
    description,
    time,
    isUnread = false,
}: NotificationItemProps) {
    const getIcon = (type: string) => {
        switch (type) {
            case "success":
                return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case "payment":
                return <CreditCard className="w-5 h-5 text-orange-400" />;
            case "message":
                return <MessageSquare className="w-5 h-5 text-blue-500" />;
            case "document":
                return <FileText className="w-5 h-5 text-teal-500" />;
            default:
                return <CheckCircle2 className="w-5 h-5 text-gray-500" />;
        }
    };

    const getIconBg = (type: string) => {
        switch (type) {
            case "success":
                return "bg-green-50";
            case "payment":
                return "bg-orange-50";
            case "message":
                return "bg-blue-50";
            case "document":
                return "bg-teal-50";
            default:
                return "bg-gray-50";
        }
    }

    return (
        <div className="flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 last:border-0">
            {/* Icon */}
            <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0", getIconBg(type))}>
                {getIcon(type)}
            </div>

            {/* Content */}
            <div className="flex-1">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {isUnread && <div className="w-2 h-2 rounded-full bg-teal-500" />}
                        <h3 className={cn("text-base", isUnread ? "font-semibold text-gray-900" : "font-medium text-gray-700")}>
                            {title}
                        </h3>
                    </div>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{description}</p>
                <div className="text-xs text-gray-400 mt-1">{time}</div>
            </div>

            <ChevronRight className="w-4 h-4 text-gray-400 self-center" />
        </div>
    );
}
