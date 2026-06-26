import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const getAuthHeader = () => {
    // Priority: Cookie > LocalStorage
    const token = Cookies.get('token') || localStorage.getItem('token');
    if (!token) {
        console.warn("No auth token found in Cookies or localStorage");
    }
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const chatService = {
    // Access or create a chat
    accessChat: async (userId: string) => {
        try {
            const response = await axios.post(`${API_URL}/chat`, { userId }, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error accessing chat:", error.response?.data || error.message);
            throw error;
        }
    },

    // Fetch all chats for the user
    fetchChats: async () => {
        try {
            const response = await axios.get(`${API_URL}/chat`, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error fetching chats:", {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                stack: error.stack
            });
            // Return empty array instead of throwing to prevent UI crash
            return [];
        }
    },

    // Send a message
    sendMessage: async (chatId: string, content: string, attachments: any[] = [], projectId?: string) => {
        try {
            const body: any = { chatId, content, attachments };
            if (projectId) body.project = projectId;

            const response = await axios.post(`${API_URL}/chat/message`, body, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error sending message:", error.response?.data || error.message);
            throw error;
        }
    },

    // Fetch all messages for a chat
    fetchMessages: async (chatId: string, projectId?: string) => {
        try {
            let url = `${API_URL}/chat/${chatId}`;
            if (projectId) {
                url += `?project=${projectId}`;
            }
            const response = await axios.get(url, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error fetching messages:", error.response?.data || error.message);
            throw error;
        }
    },

    // Upload File
    uploadFile: async (file: File) => {
        try {
            const formData = new FormData();
            formData.append('image', file); // Field name expected by backend is 'image'

            const response = await axios.post(`${API_URL}/upload`, formData, {
                headers: {
                    ...getAuthHeader().headers,
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error: any) {
            console.error("Error uploading file:", error.response?.data || error.message);
            throw error;
        }
    },

    // Edit a message
    editMessage: async (messageId: string, content: string) => {
        try {
            const response = await axios.put(`${API_URL}/chat/message/${messageId}`, {
                content
            }, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error editing message:", error.response?.data || error.message);
            throw error;
        }
    },

    // Delete a message
    deleteMessage: async (messageId: string) => {
        try {
            const response = await axios.delete(`${API_URL}/chat/message/${messageId}`, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error deleting message:", error.response?.data || error.message);
            throw error;
        }
    },

    // Fetch Admins
    fetchAdmins: async () => {
        try {
            const response = await axios.get(`${API_URL}/users/admins`, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error fetching admins:", error.response?.data || error.message);
            throw error;
        }
    },

    // Fetch All Clients
    fetchAllClients: async () => {
        try {
            const response = await axios.get(`${API_URL}/clients`, getAuthHeader());
            return response.data;
        } catch (error: any) {
            console.error("Error fetching clients:", error.response?.data || error.message);
            // Return empty array instead of throwing to prevent UI crash
            return [];
        }
    }
};
