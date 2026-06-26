import { CheckCircle2, Circle } from "lucide-react";

interface ActivityItem {
    id: string;
    title: string;
    description: string;
    date: string;
    completed?: boolean;
}

interface DeadlineItem {
    id: string;
    title: string;
    date: string;
}

export function RecentActivity({
    updates,
    deadlines,
}: {
    updates: ActivityItem[];
    deadlines: DeadlineItem[];
}) {
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6 h-full">
            <div className="mb-8">
                <h3 className="font-semibold text-gray-900 mb-6">Recent Updates</h3>
                <div className="space-y-6 relative">
                    <div className="absolute left-[9px] top-2 bottom-2 w-[1px] bg-gray-100" />
                    {updates.map((item) => (
                        <div key={item.id} className="relative pl-8">
                            <div className="absolute left-0 top-1 w-5 h-5 bg-white flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-teal-500 bg-white" />
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-900">{item.title}</h4>
                                <p className="text-xs text-gray-500 mt-1 mb-1">{item.description}</p>
                                <span className="text-[10px] text-gray-400">{item.date}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <h3 className="font-semibold text-gray-900 mb-6">Upcoming Deadlines</h3>
                <div className="space-y-4">
                    {deadlines.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full border border-orange-200 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-orange-400" />
                                </div>
                                <span className="text-gray-700">{item.title}</span>
                            </div>
                            <span className="text-xs text-gray-400">{item.date}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
