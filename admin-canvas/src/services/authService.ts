/**
 * Auth Service
 * Handles authentication operations with role-based access
 */
import api from './api';

// Extended user interface with staff info and role modules
export interface StaffUser {
    id: string;
    email: string;
    staffId: string;
    staffName: string;
    department?: string;
    role: {
        id: string | null;
        name: string;
        allowedModules: string[];
    };
}

// Legacy User interface for backwards compatibility
export interface User {
    id: string;
    email: string;
    role: string;
    roles: string[];
}

export interface LoginResponse {
    user: StaffUser;
    token: string;
    refreshToken: string;
}

export const authService = {
    /**
     * Staff Login - Primary login method
     * Returns staff info with role and allowed modules
     */
    async login(email: string, password: string): Promise<StaffUser> {
        const response = await api.post('/auth/staff/login', { email, password });

        if (response.data.success) {
            const { token, refreshToken, user } = response.data.data;

            localStorage.setItem('token', token);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));

            return user;
        }
        throw new Error(response.data.message);
    },

    /**
     * Legacy login (for backwards compatibility)
     */
    async legacyLogin(email: string, password: string): Promise<User> {
        const response = await api.post('/auth/login', { email, password });

        if (response.data.success) {
            const { token, refreshToken, user } = response.data.data;

            localStorage.setItem('token', token);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));

            return user;
        }
        throw new Error(response.data.message);
    },

    /**
     * Register new user (admin only in practice)
     */
    async register(email: string, password: string, role: string = 'receptionist') {
        const response = await api.post('/auth/register', { email, password, role });
        return response.data;
    },

    /**
     * Create staff account (admin only)
     */
    async createStaffAccount(data: {
        email: string;
        password: string;
        name: string;
        role_id: string;
        phone?: string;
        shift?: string;
        department_id?: string;
    }) {
        const response = await api.post('/auth/staff/create-account', data);
        return response.data.data;
    },

    /**
     * Logout - Clear all stored auth data
     */
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    },

    /**
     * Get current user from API
     */
    async getCurrentUser(): Promise<StaffUser> {
        const response = await api.get('/auth/me');
        return response.data.data;
    },

    /**
     * Refresh token
     */
    async refreshToken(): Promise<string> {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await api.post('/auth/refresh-token', { refreshToken });

        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            return response.data.data.token;
        }
        throw new Error('Token refresh failed');
    },

    /**
     * Check if logged in
     */
    isAuthenticated(): boolean {
        return !!localStorage.getItem('token');
    },

    /**
     * Get stored user
     */
    getUser(): StaffUser | null {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    /**
     * Check if user has a specific role
     */
    hasRole(role: string): boolean {
        const user = this.getUser();
        if (!user) return false;
        return user.role?.name?.toLowerCase() === role.toLowerCase();
    },

    /**
     * Check if user has any of the specified roles
     */
    hasAnyRole(roles: string[]): boolean {
        const user = this.getUser();
        if (!user) return false;
        return roles.some(role => user.role?.name?.toLowerCase() === role.toLowerCase());
    },

    /**
     * Check if user can access a specific module
     */
    canAccessModule(moduleKey: string): boolean {
        const user = this.getUser();
        if (!user?.role?.allowedModules) return false;

        // Parse if string
        let modules = user.role.allowedModules;
        if (typeof modules === 'string') {
            try {
                modules = JSON.parse(modules);
            } catch {
                return false;
            }
        }

        // Admin has access to everything
        if (Array.isArray(modules) && modules.includes('*')) return true;

        return Array.isArray(modules) && modules.includes(moduleKey);
    },

    /**
     * Get all allowed modules for current user
     */
    getAllowedModules(): string[] {
        const user = this.getUser();
        let modules = user?.role?.allowedModules || [];
        if (typeof modules === 'string') {
            try {
                modules = JSON.parse(modules);
            } catch {
                return [];
            }
        }
        return Array.isArray(modules) ? modules : [];
    },

    /**
     * Check if user is admin
     */
    isAdmin(): boolean {
        const user = this.getUser();
        if (!user) return false;
        if (user.role?.name?.toLowerCase() === 'administrator') return true;

        let modules = user.role?.allowedModules;
        if (typeof modules === 'string') {
            try {
                modules = JSON.parse(modules);
            } catch {
                return false;
            }
        }
        return Array.isArray(modules) && modules.includes('*');
    }
};

export default authService;
