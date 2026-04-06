import api from './api';

export interface NursingDiagnosis {
  id: string;
  patient_id: string;
  patient_name?: string;
  patient_code?: string;
  ipd_admission_id?: string;
  admission_code?: string;
  nurse_id: string;
  nurse_name?: string;
  diagnosis_date: string;
  diagnosis_statement: string;
  related_factors?: string[];
  defining_characteristics?: string[];
  priority: 'High' | 'Medium' | 'Low';
  goals?: Goal[];
  interventions?: Intervention[];
  evaluation?: any[];
  status: 'Active' | 'Resolved' | 'Discontinued';
  resolution_date?: string;
  outcome?: string;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  goal: string;
  timeframe: string;
  met: boolean;
}

export interface Intervention {
  intervention: string;
  frequency: string;
  performed: boolean;
}

export const nursingDiagnosisService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/nursing-diagnoses', { params });
    return response.data;
  },

  async getById(id: string): Promise<NursingDiagnosis> {
    const response = await api.get(`/nursing-diagnoses/${id}`);
    return response.data.data;
  },

  async getActiveByPatient(patientId: string) {
    const response = await api.get(`/nursing-diagnoses/patient/${patientId}/active`);
    return response.data.data;
  },

  async create(data: Partial<NursingDiagnosis>): Promise<NursingDiagnosis> {
    const response = await api.post('/nursing-diagnoses', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<NursingDiagnosis>): Promise<NursingDiagnosis> {
    const response = await api.put(`/nursing-diagnoses/${id}`, data);
    return response.data.data;
  }
};
