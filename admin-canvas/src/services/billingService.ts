/**
 * Billing Service
 */
import api from './api';

export const billingService = {
    async getAllBills(params: Record<string, any> = {}) {
        const response = await api.get('/bills', { params });
        return response.data;
    },

    async getBillById(id: string) {
        const response = await api.get(`/bills/${id}`);
        return response.data.data;
    },

    async createBill(data: Record<string, any>) {
        const response = await api.post('/bills', data);
        return response.data.data;
    },

    async updateBill(id: string, data: Record<string, any>) {
        const response = await api.put(`/bills/${id}`, data);
        return response.data.data;
    },

    async addBillItem(billId: string, item: Record<string, any>) {
        const response = await api.post(`/bills/${billId}/items`, item);
        return response.data.data;
    },

    async recordPayment(billId: string, data: Record<string, any>) {
        const response = await api.post(`/bills/${billId}/payments`, data);
        return response.data.data;
    },

    async deleteBill(id: string) {
        await api.delete(`/bills/${id}`);
    },

    async getPayments(params: Record<string, any> = {}) {
        const response = await api.get('/bills/payments', { params });
        return response.data.data;
    },

    async getBillingItems() {
        const response = await api.get('/bills/billing-items');
        return response.data.data;
    }
};

/**
 * Blood Bank Service
 */
export const bloodBankService = {
    async getInventory() {
        const response = await api.get('/blood-bank/inventory');
        return response.data.data;
    },

    async updateInventory(id: string, data: Record<string, any>) {
        const response = await api.put(`/blood-bank/inventory/${id}`, data);
        return response.data.data;
    },

    async getDonations(params: Record<string, any> = {}) {
        const response = await api.get('/blood-bank/donations', { params });
        return response.data;
    },

    async recordDonation(data: Record<string, any>) {
        const response = await api.post('/blood-bank/donations', data);
        return response.data.data;
    },

    async addDonation(data: Record<string, any>) {
        const response = await api.post('/blood-bank/donations', data);
        return response.data.data;
    },

    async updateDonation(id: string, data: Record<string, any>) {
        const response = await api.put(`/blood-bank/donations/${id}`, data);
        return response.data.data;
    },

    async deleteDonation(id: string) {
        await api.delete(`/blood-bank/donations/${id}`);
    },

    async getRequests(params: Record<string, any> = {}) {
        const response = await api.get('/blood-bank/requests', { params });
        return response.data;
    },

    async createRequest(data: Record<string, any>) {
        const response = await api.post('/blood-bank/requests', data);
        return response.data.data;
    },

    async updateRequest(id: string, data: Record<string, any>) {
        const response = await api.put(`/blood-bank/requests/${id}`, data);
        return response.data.data;
    },

    async issueBlood(id: string, unitsIssued: number) {
        const response = await api.put(`/blood-bank/requests/${id}/issue`, { units_issued: unitsIssued });
        return response.data.data;
    },

    async getCompatibility(bloodGroup: string) {
        const response = await api.get(`/blood-bank/compatibility/${bloodGroup}`);
        return response.data.data;
    }
};
