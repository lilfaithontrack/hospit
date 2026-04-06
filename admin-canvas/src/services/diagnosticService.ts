/**
 * Lab Test Service
 */
import api from './api';

export const labTestService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/lab-tests', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/lab-tests/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/lab-tests', data);
        return response.data.data;
    },

    async collectSample(id: string) {
        const response = await api.put(`/lab-tests/${id}/collect-sample`);
        return response.data.data;
    },

    async addResults(id: string, results: Record<string, any>, resultText?: string) {
        const response = await api.put(`/lab-tests/${id}/results`, { results, result_text: resultText });
        return response.data.data;
    },

    async verify(id: string) {
        const response = await api.put(`/lab-tests/${id}/verify`);
        return response.data.data;
    },

    async getCatalog() {
        const response = await api.get('/lab-tests/catalog');
        return response.data.data;
    },

    async getPending() {
        const response = await api.get('/lab-tests/pending');
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/lab-tests/${id}`, data);
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/lab-tests/${id}`);
    }
};

/**
 * Radiology Service
 */
export const radiologyService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/radiology', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/radiology/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/radiology', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/radiology/${id}`, data);
        return response.data.data;
    },

    async uploadImage(id: string, file: File) {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post(`/radiology/${id}/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data.data;
    },

    async schedule(id: string, scheduledDate: string, scheduledTime: string, equipmentId?: string) {
        const response = await api.put(`/radiology/${id}/schedule`, { scheduled_date: scheduledDate, scheduled_time: scheduledTime, equipment_id: equipmentId });
        return response.data.data;
    },

    async addReport(id: string, reportData: Record<string, any>) {
        const response = await api.put(`/radiology/${id}/report`, reportData);
        return response.data.data;
    },

    async getEquipment() {
        const response = await api.get('/radiology/equipment');
        return response.data.data;
    },

    async getStats() {
        const response = await api.get('/radiology/stats');
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/radiology/${id}`);
    }
};

/**
 * Medical Equipment Service
 */
export const medicalEquipmentService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/equipment', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/equipment/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/equipment', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/equipment/${id}`, data);
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/equipment/${id}`);
    }
};
