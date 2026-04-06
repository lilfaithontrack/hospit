/**
 * Staff Role Service
 * Handles staff role CRUD operations
 */
import api from './api';

export interface StaffRole {
    id: string;
    name: string;
    description: string;
    allowed_modules: string[];
    is_system: boolean;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface ModuleInfo {
    key: string;
    label: string;
    category: string;
    icon: string;
}

export interface ModulesByCategory {
    [category: string]: ModuleInfo[];
}

export const staffRoleService = {
    /**
     * Get all roles (admin only)
     */
    async getAll(params?: { page?: number; limit?: number; search?: string }): Promise<{ data: StaffRole[]; pagination: any }> {
        const response = await api.get('/staff-roles', { params });
        return response.data.data ? response.data : { data: response.data.data, pagination: response.data.pagination };
    },

    /**
     * Get active roles for dropdowns (public)
     */
    async getActiveRoles(): Promise<StaffRole[]> {
        const response = await api.get('/staff-roles/active');
        return response.data.data;
    },

    /**
     * Get role by ID
     */
    async getById(id: string): Promise<StaffRole> {
        const response = await api.get(`/staff-roles/${id}`);
        return response.data.data;
    },

    /**
     * Get available modules (grouped by category)
     */
    async getModules(grouped: boolean = true): Promise<ModulesByCategory | ModuleInfo[]> {
        const response = await api.get('/staff-roles/modules', { params: { grouped } });
        return response.data.data;
    },

    /**
     * Create new role
     */
    async create(data: Partial<StaffRole>): Promise<StaffRole> {
        const response = await api.post('/staff-roles', data);
        return response.data.data;
    },

    /**
     * Update role
     */
    async update(id: string, data: Partial<StaffRole>): Promise<StaffRole> {
        const response = await api.put(`/staff-roles/${id}`, data);
        return response.data.data;
    },

    /**
     * Delete role
     */
    async delete(id: string): Promise<void> {
        await api.delete(`/staff-roles/${id}`);
    },

    /**
     * Get staff count by role
     */
    async getStaffCount(): Promise<{ id: string; name: string; staff_count: number }[]> {
        const response = await api.get('/staff-roles/staff-count');
        return response.data.data;
    }
};

export default staffRoleService;
