import api from '@/lib/api';
import { Project } from '@/types';

export interface DashboardStats {
    stats: {
        activeProjects: number;
        activeUsers: number;
        totalBudget: number;
        completedMilestones: number;
    };
    activeProjects: Project[];
    recentActivity: {
        id: string;
        title: string;
        description: string;
        date: string;
        type: 'project' | 'task';
    }[];
}

export const dashboardService = {
    // Get dashboard stats
    getStats: async (): Promise<DashboardStats> => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    }
};
