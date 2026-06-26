import api from './api';

export const miscService = {
    // Inquiry/Contact Form
    createInquiry: async (data: any) => {
        const response = await api.post('/inquiries', data);
        return response.data;
    },

    // Newsletter
    subscribeNewsletter: async (email: string) => {
        const response = await api.post('/newsletter/subscribe', { email });
        return response.data;
    }
};
