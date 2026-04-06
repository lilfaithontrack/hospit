import api from './api';

export interface FeedbackItem {
    id: string;
    patient_id?: string;
    patient_name?: string;
    feedback_type: string;
    rating: number;
    comment?: string;
    department?: string;
    staff_id?: string;
    is_anonymous?: boolean;
    response?: string;
    responded_by?: string;
    responded_at?: string;
    status: string;
    created_at: string;
}

export interface FeedbackStats {
    overall: {
        total: number;
        avg_rating: string;
        positive_percent: number;
        negative_percent: number;
    };
    byType: Array<{ feedback_type: string; count: number; avg_rating: number }>;
    byStatus: Array<{ status: string; count: number }>;
    recent: FeedbackItem[];
}

export const feedbackService = {
    getAll: async (params?: any) => {
        const response = await api.get('/feedback', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/feedback/${id}`);
        return response.data;
    },
    create: async (data: Partial<FeedbackItem>) => {
        const response = await api.post('/feedback', data);
        return response.data;
    },
    update: async (id: string, data: Partial<FeedbackItem>) => {
        const response = await api.put(`/feedback/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/feedback/${id}`);
        return response.data;
    },
    respond: async (id: string, data: { response: string; responded_by?: string }) => {
        const response = await api.post(`/feedback/${id}/respond`, data);
        return response.data;
    },
    getStats: async (): Promise<FeedbackStats> => {
        const response = await api.get('/feedback/stats');
        return response.data;
    }
};
