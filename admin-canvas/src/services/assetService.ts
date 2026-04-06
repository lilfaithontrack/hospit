import api from './api';

export interface Asset {
    id: string;
    asset_code: string;
    name: string;
    category: string;
    description?: string;
    manufacturer?: string;
    model?: string;
    serial_number?: string;
    purchase_date?: string;
    purchase_price: number;
    current_value: number;
    depreciation_rate: number;
    location?: string;
    department?: string;
    assigned_to?: string;
    status: string;
    condition_rating: string;
    warranty_expiry?: string;
    last_maintenance_date?: string;
    next_maintenance_date?: string;
    supplier?: string;
    notes?: string;
    created_at: string;
}

export interface MaintenanceLog {
    id: string;
    asset_id: string;
    maintenance_type: string;
    description?: string;
    cost: number;
    performed_by?: string;
    performed_date: string;
    next_due_date?: string;
    status: string;
    notes?: string;
}

export const assetService = {
    getAll: async (params?: any) => {
        const response = await api.get('/assets', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/assets/${id}`);
        return response.data;
    },
    create: async (data: Partial<Asset>) => {
        const response = await api.post('/assets', data);
        return response.data;
    },
    update: async (id: string, data: Partial<Asset>) => {
        const response = await api.put(`/assets/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/assets/${id}`);
        return response.data;
    },
    addMaintenance: async (id: string, data: Partial<MaintenanceLog>) => {
        const response = await api.post(`/assets/${id}/maintenance`, data);
        return response.data;
    },
    getMaintenanceLog: async (id: string) => {
        const response = await api.get(`/assets/${id}/maintenance`);
        return response.data;
    },
    getDueMaintenance: async () => {
        const response = await api.get('/assets/due-maintenance');
        return response.data;
    },
    getStats: async () => {
        const response = await api.get('/assets/stats');
        return response.data;
    }
};
