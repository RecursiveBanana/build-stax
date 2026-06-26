import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ProjectCardProps {
    projectId?: string;
    title: string;
    description: string;
    status: "In Progress" | "Completed" | "Delayed" | "Active" | "Done" | "In Review" | "Delivered" | "On Hold";
    progress: number;
    nextStep: string;
    dueDate: string;
}

export function ProjectCard({
    projectId,
    title,
    description,
    status,
    progress,
    nextStep,
    dueDate,
}: ProjectCardProps) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case "Active":
            case "In Progress":
                return "bg-blue-50 text-blue-600 hover:bg-blue-50";
            case "Completed":
            case "Done":
                return "bg-teal-50 text-teal-600 hover:bg-teal-50";
            default:
                return "bg-gray-100 text-gray-600 hover:bg-gray-100";
        }
    };

    return (
        <div className="border border-gray-100 rounded-xl p-6 bg-white hover:border-teal-100/50 hover:shadow-sm transition-all flex flex-col h-full">
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <Badge variant="secondary" className={`font-normal ${getStatusColor(status)}`}>
                    {status}
                </Badge>
            </div>

            <p className="text-sm text-gray-500 mb-6 flex-grow">{description}</p>

            <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500 font-medium">Progress</span>
                    <span className="text-gray-900 font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2 bg-gray-100" indicatorClassName="bg-teal-500" />
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2">
                    {status === "Done" || status === "Completed" ? (
                        <Clock className="w-3.5 h-3.5" />
                    ) : (
                        <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>
                        {status === "Done" || status === "Completed" ? "Completed" : `Next: ${nextStep}`}
                    </span>
                </div>
                <span>{status === "Done" || status === "Completed" ? dueDate : `Due: ${dueDate}`}</span>
            </div>

            {projectId && (
                <div className="mt-6 flex justify-center">
                    <Button variant="ghost" className="text-sm font-medium text-gray-900 hover:bg-transparent hover:underline p-0 h-auto" asChild>
                        <Link href={`/dashboard/projects/${projectId}`}>
                            View Details <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
