import api from './api';

export interface Setting {
    id: string;
    setting_key: string;
    setting_value: string;
    category: string;
    data_type: string;
    description: string;
    is_public: boolean;
}

export const settingsService = {
    getAll: async () => {
        const response = await api.get('/settings');
        return response.data;
    },
    getByCategory: async (category: string) => {
        const response = await api.get(`/settings/category/${category}`);
        return response.data;
    },
    getAsMap: async () => {
        const response = await api.get('/settings/map');
        return response.data;
    },
    get: async (key: string) => {
        const response = await api.get(`/settings/${key}`);
        return response.data;
    },
    bulkUpdate: async (settings: Record<string, string>) => {
        const response = await api.put('/settings', { settings });
        return response.data;
    },
    set: async (key: string, value: string) => {
        const response = await api.put(`/settings/${key}`, { value });
        return response.data;
    }
};
