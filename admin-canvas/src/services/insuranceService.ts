import api from './api';

export interface InsuranceProvider {
    id: string;
    name: string;
    code: string;
    contact_number: string;
    email: string;
    coverage_details: string;
    status: 'Active' | 'Inactive';
}

export interface InsuranceClaim {
    id: string;
    claim_number: string;
    bill_id: string;
    patient_id: string;
    insurance_provider_id: string;
    amount: number;
    status: 'Pending' | 'Approved' | 'Rejected';
    documents: string[];
    notes: string;
    admin_notes?: string;
    created_at: string;
    Patient?: { name: string };
    InsuranceProvider?: { name: string };
}

export const insuranceService = {
    // Providers
    getProviders: async () => {
        const response = await api.get('/insurance/providers');
        return response.data;
    },
    createProvider: async (data: Partial<InsuranceProvider>) => {
        const response = await api.post('/insurance/providers', data);
        return response.data;
    },
    updateProvider: async (id: string, data: Partial<InsuranceProvider>) => {
        const response = await api.put(`/insurance/providers/${id}`, data);
        return response.data;
    },
    deleteProvider: async (id: string) => {
        const response = await api.delete(`/insurance/providers/${id}`);
        return response.data;
    },

    // Claims
    getClaims: async (status?: string) => {
        const response = await api.get('/insurance/claims', { params: { status } });
        return response.data; // Expecting { success: true, data: [...] }
    },
    createClaim: async (formData: FormData) => {
        const response = await api.post('/insurance/claims', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    updateClaimStatus: async (id: string, status: 'Approved' | 'Rejected', admin_notes: string) => {
        const response = await api.put(`/insurance/claims/${id}/status`, { status, admin_notes });
        return response.data;
    }
};
