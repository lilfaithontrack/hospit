/**
 * Room and Bed Service
 */
import api from './api';

export const roomService = {
    async getAllRooms(params: Record<string, any> = {}) {
        const response = await api.get('/rooms', { params });
        return response.data;
    },

    async getRoomById(id: string) {
        const response = await api.get(`/rooms/${id}`);
        return response.data.data;
    },

    async createRoom(data: Record<string, any>) {
        const response = await api.post('/rooms', data);
        return response.data.data;
    },

    async updateRoom(id: string, data: Record<string, any>) {
        const response = await api.put(`/rooms/${id}`, data);
        return response.data.data;
    },

    async updateRoomStatus(id: string, status: string) {
        const response = await api.put(`/rooms/${id}/status`, { status });
        return response.data.data;
    },

    async getAvailableRooms(roomType?: string) {
        const response = await api.get('/rooms/available', { params: { room_type: roomType } });
        return response.data.data;
    },

    async getOccupancyStats() {
        const response = await api.get('/rooms/occupancy-stats');
        return response.data.data;
    },

    // Wards
    async getAllWards(params: Record<string, any> = {}) {
        const response = await api.get('/rooms/wards', { params });
        return response.data;
    },

    async createWard(data: Record<string, any>) {
        const response = await api.post('/rooms/wards', data);
        return response.data.data;
    },

    async updateWard(id: string, data: Record<string, any>) {
        const response = await api.put(`/rooms/wards/${id}`, data);
        return response.data.data;
    },

    async deleteWard(id: string) {
        await api.delete(`/rooms/wards/${id}`);
    },

    // Beds
    async getAllBeds(params: Record<string, any> = {}) {
        const response = await api.get('/rooms/beds', { params });
        return response.data;
    },

    async getAvailableBeds(wardId?: string) {
        const response = await api.get('/rooms/beds/available', { params: { ward_id: wardId } });
        return response.data.data;
    },

    async updateBedStatus(id: string, status: string) {
        const response = await api.put(`/rooms/beds/${id}/status`, { status });
        return response.data.data;
    },

    async createBed(data: Record<string, any>) {
        const response = await api.post('/rooms/beds', data);
        return response.data.data;
    },

    async deleteBed(id: string) {
        await api.delete(`/rooms/beds/${id}`);
    }
};

/**
 * ICU Service
 */
export const icuService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/icu', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/icu/${id}`);
        return response.data.data;
    },

    async admit(data: Record<string, any>) {
        const response = await api.post('/icu', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/icu/${id}`, data);
        return response.data.data;
    },

    async updateVitals(id: string, vitals: Record<string, any>) {
        const response = await api.put(`/icu/${id}/vitals`, vitals);
        return response.data.data;
    },

    async discharge(id: string, data: Record<string, any>) {
        const response = await api.put(`/icu/${id}/discharge`, data);
        return response.data.data;
    },

    async getBeds() {
        const response = await api.get('/icu/beds');
        return response.data.data;
    },

    async getVitalsHistory(id: string, limit: number = 24) {
        const response = await api.get(`/icu/${id}/vitals-history`, { params: { limit } });
        return response.data.data;
    },

    async getStats() {
        const response = await api.get('/icu/stats');
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/icu', data);
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/icu/${id}`);
    }
};

/**
 * Surgery Service
 */
export const surgeryService = {
    async getAll(params: Record<string, any> = {}) {
        const response = await api.get('/surgeries', { params });
        return response.data;
    },

    async getById(id: string) {
        const response = await api.get(`/surgeries/${id}`);
        return response.data.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/surgeries', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/surgeries/${id}`, data);
        return response.data.data;
    },

    async updateStatus(id: string, status: string) {
        const response = await api.put(`/surgeries/${id}/status`, { status });
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/surgeries/${id}`);
    },

    async getByDate(date: string) {
        const response = await api.get(`/surgeries/scheduled/${date}`);
        return response.data.data;
    },

    async getOperatingRooms() {
        const response = await api.get('/surgeries/operating-rooms');
        return response.data.data;
    }
};

/**
 * Ambulance Service
 */
export const ambulanceService = {
    async getAll() {
        const response = await api.get('/ambulance');
        return response.data;
    },

    async getRequests() {
        const response = await api.get('/ambulance/requests');
        return response.data;
    },

    async publicRequest(data: Record<string, any>) {
        // Use a direct axios call or a specific instance that doesn't require auth if your 'api' instance adds tokens
        // Assuming api instance handles auth header injection, we might need a separate instance or conditional logic.
        // For now, using the same api instance but the backend endpoint is public.
        // If the interceptor adds a token, it shouldn't matter as the backend ignores it for this route.
        const response = await api.post('/ambulance/public/request', data);
        return response.data;
    },

    async create(data: Record<string, any>) {
        const response = await api.post('/ambulance', data);
        return response.data.data;
    },

    async update(id: string, data: Record<string, any>) {
        const response = await api.put(`/ambulance/${id}`, data);
        return response.data.data;
    },

    async delete(id: string) {
        await api.delete(`/ambulance/${id}`);
    },

    async updateLocation(id: string, location: { lat: number, lng: number }) {
        const response = await api.put(`/ambulance/${id}/location`, location);
        return response.data.data;
    },

    async updateStatus(id: string, status: string) {
        const response = await api.put(`/ambulance/${id}/status`, { status });
        return response.data.data;
    }
};
