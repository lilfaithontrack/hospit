import api from './api';

export interface ShiftHandover {
  id: string;
  handover_date: string;
  handover_time: string;
  shift: 'Morning' | 'Afternoon' | 'Night';
  ward_id?: string;
  ward_name?: string;
  department_id?: string;
  department_name?: string;
  outgoing_nurse_id: string;
  outgoing_nurse_name?: string;
  incoming_nurse_id?: string;
  incoming_nurse_name?: string;
  total_patients: number;
  critical_patients: number;
  new_admissions: number;
  discharges: number;
  patient_updates?: PatientUpdate[];
  pending_tasks?: string;
  equipment_status?: string;
  medication_concerns?: string;
  general_notes?: string;
  status: 'Pending' | 'Acknowledged' | 'Completed';
  acknowledged_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientUpdate {
  patient_id: string;
  patient_name: string;
  room: string;
  diagnosis: string;
  condition: string;
  updates: string;
  pending_tasks: string;
  concerns: string;
}

export const shiftHandoverService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/shift-handovers', { params });
    return response.data;
  },

  async getById(id: string): Promise<ShiftHandover> {
    const response = await api.get(`/shift-handovers/${id}`);
    return response.data.data;
  },

  async getLatest(wardId: string, shift: string) {
    const response = await api.get('/shift-handovers/latest', {
      params: { ward_id: wardId, shift }
    });
    return response.data.data;
  },

  async create(data: Partial<ShiftHandover>): Promise<ShiftHandover> {
    const response = await api.post('/shift-handovers', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<ShiftHandover>): Promise<ShiftHandover> {
    const response = await api.put(`/shift-handovers/${id}`, data);
    return response.data.data;
  },

  async acknowledge(id: string, incomingNurseId: string): Promise<ShiftHandover> {
    const response = await api.post(`/shift-handovers/${id}/acknowledge`, {
      incoming_nurse_id: incomingNurseId
    });
    return response.data.data;
  }
};
