/**
 * IPD Service
 */
import api from './api';

export const ipdService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/ipd', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/ipd/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/ipd', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/ipd/${id}`, data);
        return response.data.data;
    },

    async bedTransfer(id: string, bedId: string) {
        const response = await api.put(`/ipd/${id}/bed-transfer`, { bed_id: bedId });
        return response.data.data;
    },

    async discharge(id: string, data: Record<string, any>) {
        const response = await api.put(`/ipd/${id}/discharge`, data);
        return response.data.data;
    },

    async getActive() {
        const response = await api.get('/ipd/active');
        return response.data.data;
    },

    async getAvailableBeds() {
        const response = await api.get('/ipd/beds/available');
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/ipd/${id}`);
    }
};

/**
 * OPD Service
 */
export const opdService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/opd', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/opd/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/opd', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/opd/${id}`, data);
        return response.data.data;
    },

    async addPrescription(id: string, prescription: string) {
        const response = await api.put(`/opd/${id}/prescription`, { prescription });
        return response.data.data;
    },

    async getToday(doctorId?: string) {
        const response = await api.get('/opd/today', { params: { doctor_id: doctorId } });
        return response.data.data;
    },

    async getQueue(doctorId: string) {
        const response = await api.get('/opd/queue', { params: { doctor_id: doctorId } });
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/opd/${id}`);
    }
};
