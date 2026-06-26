import api from './api';

export const blogService = {
    getPublicBlogs: async () => {
        const response = await api.get('/blogs');
        return response.data;
    },

    getBlogBySlug: async (slug: string) => {
        const response = await api.get(`/blogs/${slug}`);
        return response.data;
    }
};
