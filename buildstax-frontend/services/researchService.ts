import api from '@/lib/api';

export const researchService = {
    // Get research details by Project ID
    getResearchByProjectId: async (projectId: string) => {
        const response = await api.get(`/research/project/${projectId}`);
        return response.data;
    },

    // Add a new stage
    addStage: async (researchId: string, name: string) => {
        const response = await api.post(`/research/${researchId}/stages`, { name });
        return response.data;
    },

    // Update stage details (name/status)
    updateStage: async (researchId: string, stageId: string, data: { name?: string; status?: string }) => {
        const response = await api.put(`/research/${researchId}/stages/${stageId}`, data);
        return response.data;
    },

    // Delete a stage
    deleteStage: async (researchId: string, stageId: string) => {
        const response = await api.delete(`/research/${researchId}/stages/${stageId}`);
        return response.data;
    }
};
