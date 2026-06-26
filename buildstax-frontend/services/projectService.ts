import axios from 'axios';
import Cookies from 'js-cookie';
import { Project, ProjectFormData, MeetingFormData } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const getAuthHeader = () => {
    const token = Cookies.get('token') || localStorage.getItem('token');
    return {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    };
};

export const projectService = {
    // Get all projects
    getAllProjects: async (): Promise<Project[]> => {
        try {
            const response = await axios.get(`${API_URL}/projects`, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error("Error fetching projects:", error);
            throw error;
        }
    },

    // Get single project
    getProjectById: async (id: string): Promise<Project> => {
        const response = await axios.get(`${API_URL}/projects/${id}`, getAuthHeader());
        return response.data;
    },

    // Create project
    createProject: async (data: ProjectFormData): Promise<Project> => {
        const response = await axios.post(`${API_URL}/projects`, data, getAuthHeader());
        return response.data;
    },

    // Update project
    updateProject: async (id: string, data: Partial<ProjectFormData> | { nextStep?: string; status?: string; progress?: number }): Promise<Project> => {
        const response = await axios.put(`${API_URL}/projects/${id}`, data, getAuthHeader());
        return response.data;
    },

    // Delete project
    deleteProject: async (id: string): Promise<void> => {
        await axios.delete(`${API_URL}/projects/${id}`, getAuthHeader());
    },

    // Add meeting
    addMeeting: async (projectId: string, data: MeetingFormData): Promise<Project> => {
        const response = await axios.post(`${API_URL}/projects/${projectId}/meetings`, data, getAuthHeader());
        return response.data;
    },

    // Update meeting
    updateMeeting: async (projectId: string, meetingId: string, data: Partial<MeetingFormData>): Promise<Project> => {
        const response = await axios.put(`${API_URL}/projects/${projectId}/meetings/${meetingId}`, data, getAuthHeader());
        return response.data;
    },

    deleteMeeting: async (projectId: string, meetingId: string): Promise<Project> => {
        const response = await axios.delete(`${API_URL}/projects/${projectId}/meetings/${meetingId}`, getAuthHeader());
        return response.data;
    },

    // Upload Project Document
    uploadProjectDocument: async (projectId: string, file: File): Promise<Project> => {
        // 1. Upload file using chatService's upload endpoint (reused since it handles file upload to cloud)
        // We'll verify chatService availability or replicate logic.
        // Replicating basic upload logic to avoid circular dependency if chatService imports projectService
        const formData = new FormData();
        formData.append('image', file);

        const uploadResponse = await axios.post(`${API_URL}/upload`, formData, {
            headers: {
                ...getAuthHeader().headers,
                'Content-Type': 'multipart/form-data',
            },
        });

        const newDoc = {
            name: file.name,
            url: uploadResponse.data.url,
            type: file.type.startsWith('image/') ? 'image' : file.type === 'application/pdf' ? 'pdf' : 'file',
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
            uploadedAt: new Date().toISOString()
        };

        // 2. Fetch current project to get existing documents
        const projectResponse = await axios.get(`${API_URL}/projects/${projectId}`, getAuthHeader());
        const currentDocuments = projectResponse.data.documents || [];

        // 3. Update project with new document list
        const updatedDocuments = [...currentDocuments, newDoc];

        // Using existing updateProject
        const response = await axios.put(`${API_URL}/projects/${projectId}`, { documents: updatedDocuments }, getAuthHeader());
        return response.data;
    },

    // Delete Document
    deleteProjectDocument: async (projectId: string, documentId: string): Promise<Project> => {
        const response = await axios.delete(`${API_URL}/projects/${projectId}/documents/${documentId}`, getAuthHeader());
        return response.data;
    }
};
