import api from './api';

export interface PatientMonitoring {
  id: string;
  patient_id: string;
  patient_name?: string;
  patient_code?: string;
  ipd_admission_id?: string;
  admission_code?: string;
  monitoring_date: string;
  monitoring_time: string;
  monitoring_type: 'Routine' | 'Critical' | 'Post-Op' | 'ICU' | 'Emergency';
  vital_signs?: VitalSigns;
  intake_records?: IntakeRecord[];
  output_records?: OutputRecord[];
  observations?: any;
  consciousness_level?: string;
  pain_score?: number;
  mobility_status?: string;
  recorded_by: string;
  recorded_by_name?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VitalSigns {
  temperature?: number;
  temperature_unit?: string;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  pulse?: number;
  respiratory_rate?: number;
  oxygen_saturation?: number;
  oxygen_delivery?: string;
  blood_glucose?: number;
  blood_glucose_unit?: string;
}

export interface IntakeRecord {
  time: string;
  type: string;
  description: string;
  amount: number;
  unit: string;
}

export interface OutputRecord {
  time: string;
  type: string;
  amount: number;
  unit: string;
  characteristics?: string;
}

export const patientMonitoringService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/patient-monitoring', { params });
    return response.data;
  },

  async getById(id: string): Promise<PatientMonitoring> {
    const response = await api.get(`/patient-monitoring/${id}`);
    return response.data.data;
  },

  async getPatientHistory(patientId: string, startDate: string, endDate: string) {
    const response = await api.get(`/patient-monitoring/patient/${patientId}/history`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data.data;
  },

  async getLatestVitals(patientId: string) {
    const response = await api.get(`/patient-monitoring/patient/${patientId}/vitals/latest`);
    return response.data.data;
  },

  async getIOSummary(patientId: string, date: string) {
    const response = await api.get(`/patient-monitoring/patient/${patientId}/io-summary`, {
      params: { date }
    });
    return response.data.data;
  },

  async create(data: Partial<PatientMonitoring>): Promise<PatientMonitoring> {
    const response = await api.post('/patient-monitoring', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<PatientMonitoring>): Promise<PatientMonitoring> {
    const response = await api.put(`/patient-monitoring/${id}`, data);
    return response.data.data;
  }
};
