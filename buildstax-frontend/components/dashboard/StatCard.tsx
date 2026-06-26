import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface StatCardProps {
    label: string;
    value: string;
    subValue?: string;
    icon?: LucideIcon;
    progress?: number;
    highlight?: boolean;
}

export function StatCard({
    label,
    value,
    subValue,
    icon: Icon,
    progress,
    highlight,
}: StatCardProps) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    {Icon && (
                        <Icon
                            className={`w-4 h-4 ${highlight ? "text-indigo-600" : "text-slate-400"
                                }`}
                        />
                    )}
                </div>
                <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
                    {progress !== undefined && (
                        <div className="space-y-2">
                            <Progress value={progress} className="h-2 bg-slate-100" indicatorClassName="bg-indigo-600" />
                        </div>
                    )}
                    {subValue && <p className="text-xs text-slate-500">{subValue}</p>}
                </div>
            </CardContent>
        </Card>
    );
}
