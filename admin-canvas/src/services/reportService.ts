import api from './api';

export const reportService = {
    getDashboardStats: async () => {
        const [patients, doctors, appointments, bills] = await Promise.all([
            api.get('/patients?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
            api.get('/doctors?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
            api.get('/appointments?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
            api.get('/bills?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
        ]);

        return {
            patients: patients.data?.pagination?.total || 0,
            doctors: doctors.data?.pagination?.total || 0,
            appointments: appointments.data?.pagination?.total || 0,
            bills: bills.data?.pagination?.total || 0,
        };
    },

    getInventoryStats: async () => {
        const response = await api.get('/inventory/stats');
        return response.data;
    },

    getAssetStats: async () => {
        const response = await api.get('/assets/stats');
        return response.data;
    },

    getFeedbackStats: async () => {
        const response = await api.get('/feedback/stats');
        return response.data;
    },

    getPharmacyLowStock: async () => {
        const response = await api.get('/pharmacy/low-stock');
        return response.data;
    },
};
