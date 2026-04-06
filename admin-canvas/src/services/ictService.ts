import api from './api';

export interface ICTAsset {
    id: string;
    type: string;
    brand: string;
    model: string;
    serial_number: string;
    assigned_to: string;
    status: 'Active' | 'Repair' | 'Retired' | 'Storage';
    purchase_date: string;
}

export interface ICTTicket {
    id: string;
    ticket_id: string;
    issue_type: string;
    priority: 'High' | 'Medium' | 'Low';
    status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
    description: string;
    reported_by: string;
    assigned_tech?: string;
    created_at: string;
}

export const ictService = {
    // Assets
    getAssets: async (query?: any) => {
        const response = await api.get('/ict/assets', { params: query });
        return response.data;
    },
    createAsset: async (data: Partial<ICTAsset>) => {
        const response = await api.post('/ict/assets', data);
        return response.data;
    },
    addAsset: (data: Partial<ICTAsset>) => api.post<ICTAsset>('/ict/assets', data),
    updateAsset: async (id: string, data: Partial<ICTAsset>) => {
        const response = await api.put(`/ict/assets/${id}`, data);
        return response.data;
    },
    deleteAsset: async (id: string) => {
        const response = await api.delete(`/ict/assets/${id}`);
        return response.data;
    },

    // Tickets
    getTickets: async (query?: any) => {
        const response = await api.get('/ict/tickets', { params: query });
        return response.data;
    },
    createTicket: async (data: Partial<ICTTicket>) => {
        const response = await api.post('/ict/tickets', data);
        return response.data;
    },
    updateTicket: async (id: string, data: Partial<ICTTicket>) => {
        const response = await api.put(`/ict/tickets/${id}`, data);
        return response.data;
    },
    deleteTicket: async (id: string) => {
        const response = await api.delete(`/ict/tickets/${id}`);
        return response.data;
    },
    addTicket: (data: Partial<ICTTicket>) => api.post<ICTTicket>('/ict/tickets', data),
};
