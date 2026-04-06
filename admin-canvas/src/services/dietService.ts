
/**
 * Diet Service
 * Handles API calls for diet and nutrition management
 */
import api from './api';

export interface DietPlan {
    id: string;
    patient_id: string;
    patient_name?: string;
    type: string;
    instructions: string;
    start_date: string;
    end_date?: string;
    status: 'Active' | 'Completed' | 'Cancelled';
    created_at?: string;
}

export interface DietStats {
    byType: { type: string; count: number }[];
    byStatus: { status: string; count: number }[];
}

export const dietService = {
    /**
     * Get all diet plans with pagination and filters
     */
    getAll: async (params: any = {}) => {
        const response = await api.get('/diet', { params });
        return response.data;
    },

    /**
     * Get diet statistics
     */
    getStats: async () => {
        const response = await api.get('/diet/stats');
        return response.data.data;
    },

    /**
     * Get diet plan by ID
     */
    getById: async (id: string) => {
        const response = await api.get(`/diet/${id}`);
        return response.data.data;
    },

    /**
     * Create new diet plan
     */
    create: async (data: Partial<DietPlan>) => {
        const response = await api.post('/diet', data);
        return response.data.data;
    },

    /**
     * Update diet plan status
     */
    updateStatus: async (id: string, status: string) => {
        const response = await api.put(`/diet/${id}/status`, { status });
        return response.data.data;
    },

    /**
     * Delete diet plan
     */
    delete: async (id: string) => {
        await api.delete(`/diet/${id}`);
    },

    /**
     * Get diet plans by patient ID
     */
    getByPatient: async (patientId: string) => {
        const response = await api.get(`/diet/patient/${patientId}`);
        return response.data.data;
    }
};
