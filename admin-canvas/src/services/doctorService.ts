/**
 * Doctor Service
 * API calls for doctor management
 */
import api from './api';

export interface Doctor {
    id: string;
    doctor_id: string;
    name: string;
    specialization: string;
    department_id?: string;
    department_name?: string;
    qualification?: string;
    experience_years?: number;
    phone: string;
    email: string;
    consultation_fee?: number;
    available_days?: string[];
    available_time_start?: string;
    available_time_end?: string;
    status: 'Available' | 'On Leave' | 'Busy' | 'Off Duty';
    rating?: number;
    total_patients?: number;
    profile_image?: string;
    created_at: string;
    updated_at: string;
}

export const doctorService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/doctors', { params });
        return response.data;
    },

    async getById(id: string): Promise<Doctor> {
        const response = await api.get(`/doctors/${id}`);
        return response.data.data;
    },

    async create(data: Partial<Doctor>): Promise<Doctor> {
        const response = await api.post('/doctors', data);
        return response.data.data;
    },

    async update(id: string, data: Partial<Doctor>): Promise<Doctor> {
        const response = await api.put(`/doctors/${id}`, data);
        return response.data.data;
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/doctors/${id}`);
    },

    async getByDepartment(deptId: string) {
        const response = await api.get(`/doctors/department/${deptId}`);
        return response.data.data;
    },

    async getAvailable(date: string, departmentId?: string) {
        const response = await api.get('/doctors/available', {
            params: { date, department_id: departmentId }
        });
        return response.data.data;
    },

    async getSchedule(id: string, date: string) {
        const response = await api.get(`/doctors/${id}/schedule`, { params: { date } });
        return response.data.data;
    },

    async getAppointments(id: string, params: Record<string, any> = {}) {
        const response = await api.get(`/doctors/${id}/appointments`, { params });
        return response.data;
    },

    async updateAvailability(id: string, data: {
        available_days?: string[];
        available_time_start?: string;
        available_time_end?: string;
        status?: string;
    }) {
        const response = await api.put(`/doctors/${id}/availability`, data);
        return response.data.data;
    }
};
