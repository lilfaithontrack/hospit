import api from './api';

export interface MedicationAdministration {
  id: string;
  patient_id: string;
  patient_name?: string;
  patient_code?: string;
  ipd_admission_id?: string;
  admission_code?: string;
  room_number?: string;
  bed_number?: string;
  doctor_id: string;
  doctor_name?: string;
  administration_date: string;
  administration_time: string;
  regimen_type?: string;
  cycle_number?: number;
  weight?: number;
  height?: number;
  body_surface_area?: number;
  medications?: Medication[];
  past_diagnoses?: string;
  working_diagnosis?: string;
  administered_by?: string;
  verified_by?: string;
  actual_administration_time?: string;
  adverse_reactions?: string;
  patient_response?: string;
  notes?: string;
  status: 'Scheduled' | 'In Progress' | 'Administered' | 'Missed' | 'Cancelled';
  created_at: string;
  updated_at: string;
}

export interface Medication {
  name: string;
  dose: string;
  unit: string;
  route: string;
  frequency: string;
  duration?: string;
  max_dose?: string;
  special_instructions?: string;
}

export const medicationAdministrationService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/medication-administration', { params });
    return response.data;
  },

  async getById(id: string): Promise<MedicationAdministration> {
    const response = await api.get(`/medication-administration/${id}`);
    return response.data.data;
  },

  async getPending(date?: string) {
    const response = await api.get('/medication-administration/pending', {
      params: date ? { date } : {}
    });
    return response.data.data;
  },

  async getPatientSchedule(patientId: string, startDate: string, endDate: string) {
    const response = await api.get(`/medication-administration/patient/${patientId}/schedule`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data.data;
  },

  async create(data: Partial<MedicationAdministration>): Promise<MedicationAdministration> {
    const response = await api.post('/medication-administration', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<MedicationAdministration>): Promise<MedicationAdministration> {
    const response = await api.put(`/medication-administration/${id}`, data);
    return response.data.data;
  },

  async markAsAdministered(id: string, data: {
    administered_by: string;
    actual_administration_time?: string;
    patient_response?: string;
    adverse_reactions?: string;
  }): Promise<MedicationAdministration> {
    const response = await api.post(`/medication-administration/${id}/administer`, data);
    return response.data.data;
  },

  async getStats(startDate: string, endDate: string) {
    const response = await api.get('/medication-administration/stats', {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data.data;
  }
};
