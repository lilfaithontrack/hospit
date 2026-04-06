/**
 * Shift Service
 * API calls for shift management
 */
import api from './api';

export interface Shift {
    id: string;
    staff_id: string;
    staff_name?: string;
    staff_role?: string;
    shift_type: 'Morning' | 'Afternoon' | 'Night' | 'Rotating';
    start_time: string;
    end_time: string;
    shift_date: string;
    status: 'Scheduled' | 'Completed' | 'Absent' | 'Swapped';
    notes?: string;
}

export const shiftService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/shifts', { params });
        return response.data.data;
    },

    async getCurrent() {
        const response = await api.get('/shifts/current');
        return response.data.data;
    },

    async getById(id: string) {
        const response = await api.get(`/shifts/${id}`);
        return response.data.data;
    },

    async create(data: Partial<Shift>) {
        const response = await api.post('/shifts', data);
        return response.data.data;
    },

    async update(id: string, data: Partial<Shift>) {
        const response = await api.put(`/shifts/${id}`, data);
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/shifts/${id}`);
    }
};
