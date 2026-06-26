import api from '@/lib/api';
import { Milestone, Task } from '@/types';
import { researchService } from './researchService';

export const milestoneService = {
    // Get all milestones for a project
    getMilestones: async (projectId: string, projectType?: string): Promise<Milestone[]> => {
        // Platform/Development Project -> Fetch Tasks
        if (projectType !== 'Research') {
            const response = await api.get(`/tasks/project/${projectId}`);
            return response.data.map((m: any) => ({
                ...m,
                title: m.name,
                deliverables: m.tasks?.map((t: any) => ({
                    name: t.name,
                    status: t.status === 'Completed' ? 'Done' : t.status
                })) || [],
                progress: calculateProgress(m.tasks || [])
            }));
        }

        // Research Project -> Fetch Research Stages
        try {
            const research = await researchService.getResearchByProjectId(projectId);
            if (!research || !research.stages) return [];

            return research.stages.map((stage: any, index: number) => ({
                _id: `${research._id}-stage-${index}`, // Virtual ID
                project: projectId,
                title: stage.name,
                status: mapResearchStatus(stage.status),
                isMilestone: true,
                progress: stage.status === 'completed' ? 100 : (stage.status === 'current' ? 50 : 0),
                dueDate: research.deadline, // Use overall deadline as stages might not have individual ones
                deliverables: [],
                createdAt: research.createdAt,
                updatedAt: research.updatedAt
            }));
        } catch (error) {
            console.error("Failed to fetch research milestones", error);
            return [];
        }
    },
};

// Helper to map research stage status to Milestone status
function mapResearchStatus(status: string): Milestone['status'] {
    switch (status) {
        case 'completed': return 'Completed';
        case 'current': return 'In Progress';
        case 'pending': return 'Pending';
        default: return 'Pending';
    }
}

// Helper to calculate milestone progress based on subtasks
function calculateProgress(tasks: Task[]): number {
    if (!tasks || tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    return Math.round((completed / tasks.length) * 100);
}
