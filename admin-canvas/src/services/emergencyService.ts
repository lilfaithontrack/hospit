/**
 * Emergency Service
 */
import api from './api';

export const emergencyService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/emergency', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/emergency/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/emergency', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/emergency/${id}`, data);
        return response.data.data;
    },

    async getActive() {
        const response = await api.get('/emergency/active');
        return response.data.data;
    },

    async getStats() {
        const response = await api.get('/emergency/stats');
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/emergency/${id}`);
    }
};
