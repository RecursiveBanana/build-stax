import api from './api';

export const testimonialService = {
    // Public
    getTestimonials: async () => {
        const response = await api.get('/testimonials');
        return response.data;
    },

    // Admin
    getAllTestimonialsAdmin: async () => {
        const response = await api.get('/testimonials/admin/all');
        return response.data;
    },

    createTestimonial: async (data: any) => {
        const response = await api.post('/testimonials', data);
        return response.data;
    },

    updateTestimonial: async (id: string, data: any) => {
        const response = await api.put(`/testimonials/${id}`, data);
        return response.data;
    },

    deleteTestimonial: async (id: string) => {
        const response = await api.delete(`/testimonials/${id}`);
        return response.data;
    }
};
