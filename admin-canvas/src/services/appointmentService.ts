/**
 * Appointment Service
 * API calls for appointment management
 */
import api from './api';

export interface Appointment {
    id: string;
    appointment_id: string;
    patient_id: string;
    patient_name?: string;
    patient_code?: string;
    doctor_id: string;
    doctor_name?: string;
    specialization?: string;
    appointment_date: string;
    appointment_time: string;
    end_time?: string;
    type: 'New Consultation' | 'Follow Up' | 'Emergency' | 'Routine Checkup' | 'Specialist Referral';
    status: 'Scheduled' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled' | 'No Show';
    reason?: string;
    notes?: string;
    vitals?: Record<string, any>;
    prescription?: string;
    follow_up_date?: string;
    created_at: string;
    department?: string;
    symptoms?: string;
    payment_status?: 'Pending' | 'Paid' | 'Partially Paid' | 'Waived';
    payment_method?: string;
    amount?: number;
}

export const appointmentService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/appointments', { params });
        return response.data;
    },

    async getById(id: string): Promise<Appointment> {
        const response = await api.get(`/appointments/${id}`);
        return response.data.data;
    },

    async create(data: Partial<Appointment>): Promise<Appointment> {
        const response = await api.post('/appointments', data);
        return response.data.data;
    },

    async update(id: string, data: Partial<Appointment>): Promise<Appointment> {
        const response = await api.put(`/appointments/${id}`, data);
        return response.data.data;
    },

    async updateStatus(id: string, status: string) {
        const response = await api.put(`/appointments/${id}/status`, { status });
        return response.data.data;
    },

    async cancel(id: string): Promise<void> {
        await api.delete(`/appointments/${id}`);
    },

    async getToday() {
        const response = await api.get('/appointments/today');
        return response.data.data;
    },

    async getByDate(date: string) {
        const response = await api.get(`/appointments/date/${date}`);
        return response.data.data;
    },

    async getAvailableSlots(doctorId: string, date: string, duration: number = 30) {
        const response = await api.get('/appointments/available-slots', {
            params: { doctor_id: doctorId, date, duration }
        });
        return response.data.data;
    },

    async getStats(startDate: string, endDate: string) {
        const response = await api.get('/appointments/stats', {
            params: { startDate, endDate }
        });
        return response.data.data;
    }
};
