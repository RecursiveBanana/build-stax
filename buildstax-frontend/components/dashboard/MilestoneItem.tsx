"use client";

import { useState } from "react";
import { CheckCircle2, Circle, ExternalLink, ChevronDown, ChevronUp, Clock, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";

interface Deliverable {
    name: string;
    status: "Completed" | "Pending" | "Done" | "In Progress";
    link?: string;
}

interface MilestoneProps {
    title: string;
    dueDate: string;
    approvalDate?: string;
    status: "Completed" | "In Progress" | "Pending";
    progress: number;
    deliverables?: Deliverable[];
    defaultOpen?: boolean;
}

export function MilestoneItem({
    title,
    dueDate,
    approvalDate,
    status,
    progress,
    deliverables,
    defaultOpen = false,
}: MilestoneProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "Completed":
                return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case "In Progress":
                return <Clock className="w-5 h-5 text-blue-500" />;
            default:
                return <Circle className="w-5 h-5 text-gray-300" />;
        }
    };

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case "Completed":
                return "bg-green-50 text-green-700 hover:bg-green-50 border-green-200";
            case "In Progress":
                return "bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200";
            default:
                return "bg-gray-100 text-gray-600 hover:bg-gray-100";
        }
    }


    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className={cn(
                "bg-white rounded-xl border border-gray-100 mb-4 transition-all duration-200",
                isOpen ? "shadow-sm ring-1 ring-gray-100" : "hover:border-gray-200"
            )}
        >
            <div className="p-6">
                <div className="flex items-start gap-4">
                    <div className="mt-1">{getStatusIcon(status)}</div>

                    <div className="flex-1">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                            <div className="flex items-center gap-3">
                                <Badge variant="outline" className={cn("font-medium", getStatusBadgeVariant(status))}>
                                    {status}
                                </Badge>
                                <CollapsibleTrigger asChild>
                                    <Button variant="ghost" size="sm" className="p-0 h-auto hover:bg-transparent">
                                        {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                    </Button>
                                </CollapsibleTrigger>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-1 text-sm text-gray-500">
                            <span>Due: {dueDate}</span>
                            {approvalDate && (
                                <>
                                    <span>•</span>
                                    <span>Approved: {approvalDate}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <CollapsibleContent className="mt-6 pt-6 border-t border-gray-50 space-y-6">
                    {/* Progress Section */}
                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-500">Completion</span>
                            <span className="text-gray-900 font-medium">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2 bg-gray-100" indicatorClassName="bg-teal-500" />
                    </div>

                    {/* Deliverables Section */}
                    {deliverables && deliverables.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-gray-500 mb-4">Deliverables</h4>
                            <div className="space-y-3">
                                {deliverables.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center group">
                                        <div className="flex items-center gap-3">
                                            {item.status === "Completed" || item.status === "Done" ? (
                                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                            ) : item.status === "In Progress" ? (
                                                <Clock className="w-4 h-4 text-blue-500" />
                                            ) : (
                                                <Clock className="w-4 h-4 text-orange-400" />
                                            )}
                                            <span className="text-sm text-gray-700">{item.name}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge
                                                variant="secondary"
                                                className={cn(
                                                    "font-normal text-xs",
                                                    (item.status === "Completed" || item.status === "Done") && "bg-green-50 text-green-700",
                                                    item.status === "Pending" && "bg-orange-50 text-orange-600",
                                                    item.status === "In Progress" && "bg-blue-50 text-blue-600"
                                                )}
                                            >
                                                {item.status}
                                            </Badge>
                                            {item.link && (
                                                <a href={item.link} className="text-gray-400 hover:text-gray-600">
                                                    <ExternalLink className="w-4 h-4" />
                                                </a>
                                            )}
                                            {!item.link && (
                                                <span className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                                    <ExternalLink className="w-4 h-4" />
                                                </span>
                                            )}

                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </CollapsibleContent>

            </div>
        </Collapsible>
    );
}
