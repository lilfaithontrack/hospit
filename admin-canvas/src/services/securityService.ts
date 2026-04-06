import api from './api';

export interface SecurityCamera {
    id: string;
    name: string;
    location: string;
    ip_address: string;
    stream_url: string;
    status: 'Online' | 'Offline' | 'Maintenance';
    protocol?: 'RTSP' | 'HTTP' | 'HTTPS' | 'ONVIF';
    port?: number;
    username?: string;
    password?: string;
    model?: string;
    firmware_version?: string;
}

export interface SecurityVisitor {
    id: string;
    visitor_name: string;
    phone: string;
    purpose: string;
    visit_person: string;
    check_in_time: string;
    check_out_time?: string;
    id_proof_number?: string;
    status: 'Checked In' | 'Checked Out';
}

export interface SecurityIncident {
    id: string;
    incident_type: string;
    severity: 'Critical' | 'Major' | 'Minor';
    description: string;
    status: 'Open' | 'Closed' | 'Under Investigation';
    created_at: string;
}

export const securityService = {
    // Cameras
    getCameras: async () => {
        const response = await api.get('/security/cameras');
        return response.data; // { success: true, data: [...] }
    },
    createCamera: async (data: Partial<SecurityCamera>) => {
        const response = await api.post('/security/cameras', data);
        return response.data;
    },
    addCamera: (data: Partial<SecurityCamera>) => api.post<SecurityCamera>('/security/cameras', data),
    updateCamera: async (id: string, data: Partial<SecurityCamera>) => {
        const response = await api.put(`/security/cameras/${id}`, data);
        return response.data;
    },
    deleteCamera: async (id: string) => {
        const response = await api.delete(`/security/cameras/${id}`);
        return response.data;
    },

    // Visitors
    getVisitors: async (query?: any) => {
        const response = await api.get('/security/visitors', { params: query });
        return response.data;
    },
    checkInVisitor: async (data: Partial<SecurityVisitor>) => {
        const response = await api.post('/security/visitors', data);
        return response.data;
    },
    checkOutVisitor: async (id: string) => {
        const response = await api.put(`/security/visitors/${id}/checkout`);
        return response.data;
    },

    // Incidents
    getIncidents: async () => {
        const response = await api.get('/security/incidents');
        return response.data;
    },
    createIncident: async (formData: FormData) => {
        const response = await api.post('/security/incidents', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }
};
