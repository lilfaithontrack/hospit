/**
 * Patient Service
 * API calls for patient management
 */
import api from './api';

export interface PatientInsurance {
    id?: string;
    patient_id: string;
    provider_id: string;
    policy_number: string;
    member_id?: string;
    group_number?: string;
    plan_type?: string;
    coverage_type?: 'Inpatient' | 'Outpatient' | 'Both';
    policy_start_date?: string;
    policy_expiry_date?: string;
    coverage_percentage?: number;
    deductible_amount?: number;
    copay?: number;
    max_coverage_limit?: number;
    pre_auth_required?: boolean;
    employer_company_name?: string;
    employee_id?: string;
    employer_contact?: string;
    verification_status?: 'Pending' | 'Approved' | 'Rejected';
}

export interface Patient {
    id: string;
    patient_id: string;
    name: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    phone: string;
    email?: string;
    blood_group?: string;
    status: string;
    address?: string;
    region?: string;
    subcity?: string;
    woreda?: string;
    house_number?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    allergies?: string;
    medical_history?: string;
    insurance_provider?: string;
    insurance_policy_number?: string;
    created_at: string;
    updated_at: string;
}

export interface PatientListResponse {
    data: Patient[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export const patientService = {
    async getAll(params: Record<string, any> = {}): Promise<PatientListResponse> {
        const response = await api.get('/patients', { params });
        return response.data;
    },

    async getById(id: string): Promise<Patient> {
        const response = await api.get(`/patients/${id}`);
        return response.data.data;
    },

    async create(data: Partial<Patient>): Promise<Patient> {
        const response = await api.post('/patients', data);
        return response.data.data;
    },

    async update(id: string, data: Partial<Patient>): Promise<Patient> {
        const response = await api.put(`/patients/${id}`, data);
        return response.data.data;
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/patients/${id}`);
    },

    async search(query: string): Promise<Patient[]> {
        const response = await api.get('/patients/search', { params: { q: query } });
        return response.data.data;
    },

    async getHistory(id: string) {
        const response = await api.get(`/patients/${id}/history`);
        return response.data.data;
    },

    async getAppointments(id: string, params: Record<string, any> = {}) {
        const response = await api.get(`/patients/${id}/appointments`, { params });
        return response.data;
    },

    async getBills(id: string) {
        const response = await api.get(`/patients/${id}/bills`);
        return response.data.data;
    },

    async getStats() {
        const response = await api.get('/patients/stats');
        return response.data.data;
    },

    async saveInsurance(data: PatientInsurance) {
        const response = await api.post(`/patients/${data.patient_id}/insurance`, data);
        return response.data.data;
    },

    async getInsurance(patientId: string) {
        const response = await api.get(`/patients/${patientId}/insurance`);
        return response.data.data;
    }
};
