/**
 * Pharmacy Service
 */
import api from './api';

export const pharmacyService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/pharmacy', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/pharmacy/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/pharmacy', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/pharmacy/${id}`, data);
        return response.data.data;
    },

    async updateStock(id: string, quantity: number, operation: 'add' | 'subtract' = 'add') {
        const response = await api.put(`/pharmacy/${id}/stock`, { quantity, operation });
        return response.data.data;
    },

    async dispense(data: Record<string, any>) {
        const response = await api.post('/pharmacy/dispense', data);
        return response.data.data;
    },

    async getLowStock() {
        const response = await api.get('/pharmacy/low-stock');
        return response.data.data;
    },

    async getExpiring(days: number = 30) {
        const response = await api.get('/pharmacy/expiring', { params: { days } });
        return response.data.data;
    },

    async getCategories() {
        const response = await api.get('/pharmacy/categories');
        return response.data.data;
    },

    async getTransactions(params: Record<string, any> = {}) {
        const response = await api.get('/pharmacy/transactions', { params });
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/pharmacy/${id}`);
    }
};
