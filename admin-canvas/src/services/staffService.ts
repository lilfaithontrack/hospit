/**
 * Staff Service
 */
import api from './api';

export const staffService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/staff', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/staff/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/staff', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/staff/${id}`, data);
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/staff/${id}`);
    },

    async getNurses() {
        const response = await api.get('/staff/nurses');
        return response.data.data;
    },

    async getByDepartment(deptId: string) {
        const response = await api.get(`/staff/department/${deptId}`);
        return response.data.data;
    },

    async getByRole(role: string) {
        const response = await api.get(`/staff/role/${role}`);
        return response.data.data;
    },

    async getShifts(id: string, params: Record<string, any> = {}) {
        const response = await api.get(`/staff/${id}/shifts`, { params });
        return response.data;
    }
};
