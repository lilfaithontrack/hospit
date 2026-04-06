import api from './api';

export interface InventoryItem {
    id: string;
    item_code: string;
    name: string;
    category: string;
    description?: string;
    unit_of_measure: string;
    stock_quantity: number;
    min_stock_level: number;
    max_stock_level: number;
    reorder_level: number;
    unit_cost: number;
    supplier?: string;
    location?: string;
    is_active: boolean;
    last_restocked?: string;
    notes?: string;
    created_at: string;
}

export interface InventoryTransaction {
    id: string;
    transaction_code: string;
    item_id: string;
    item_name?: string;
    transaction_type: string;
    quantity: number;
    unit_cost: number;
    total_cost: number;
    department?: string;
    requested_by?: string;
    approved_by?: string;
    reference_number?: string;
    notes?: string;
    created_at: string;
}

export const inventoryService = {
    getAll: async (params?: any) => {
        const response = await api.get('/inventory', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/inventory/${id}`);
        return response.data;
    },
    create: async (data: Partial<InventoryItem>) => {
        const response = await api.post('/inventory', data);
        return response.data;
    },
    update: async (id: string, data: Partial<InventoryItem>) => {
        const response = await api.put(`/inventory/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/inventory/${id}`);
        return response.data;
    },
    addTransaction: async (id: string, data: Partial<InventoryTransaction>) => {
        const response = await api.post(`/inventory/${id}/transaction`, data);
        return response.data;
    },
    getTransactions: async (id: string, params?: any) => {
        const response = await api.get(`/inventory/${id}/transactions`, { params });
        return response.data;
    },
    getLowStock: async () => {
        const response = await api.get('/inventory/low-stock');
        return response.data;
    },
    getStats: async () => {
        const response = await api.get('/inventory/stats');
        return response.data;
    }
};
