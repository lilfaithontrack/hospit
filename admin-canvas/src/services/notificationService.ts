import api from './api';

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'critical';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    module: string;
    reference_id?: string;
    reference_type?: string;
    is_read: boolean;
    read_at?: string;
    is_global: boolean;
    created_at: string;
}

export const notificationService = {
    getAll: async (params?: any) => {
        const response = await api.get('/notifications', { params });
        return response.data;
    },
    getForUser: async (params?: any) => {
        const response = await api.get('/notifications/my', { params });
        return response.data;
    },
    getUnreadCount: async (): Promise<{ count: number }> => {
        const response = await api.get('/notifications/unread-count');
        return response.data;
    },
    markRead: async (id: string) => {
        const response = await api.put(`/notifications/${id}/read`);
        return response.data;
    },
    markAllRead: async () => {
        const response = await api.put('/notifications/read-all');
        return response.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/notifications/${id}`);
        return response.data;
    },
    trigger: async (module: string, event_type: string, data: any) => {
        const response = await api.post('/notifications/trigger', { module, event_type, data });
        return response.data;
    }
};
