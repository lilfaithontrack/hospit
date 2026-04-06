/**
 * Auth Context
 * Provides authentication state and role-based access control throughout the app
 */
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, StaffUser } from '@/services/authService';

interface AuthContextType {
    user: StaffUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    hasRole: (role: string) => boolean;
    hasAnyRole: (roles: string[]) => boolean;
    canAccessModule: (module: string) => boolean;
    getAllowedModules: () => string[];
    isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<StaffUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for stored user on mount
        const storedUser = authService.getUser();
        if (storedUser) {
            setUser(storedUser);
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        const userData = await authService.login(email, password);
        setUser(userData);
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const hasRole = (role: string): boolean => {
        if (!user) return false;
        return user.role?.name?.toLowerCase() === role.toLowerCase();
    };

    const hasAnyRole = (roles: string[]): boolean => {
        if (!user) return false;
        return roles.some(role => user.role?.name?.toLowerCase() === role.toLowerCase());
    };

    const canAccessModule = (moduleKey: string): boolean => {
        if (!user?.role?.allowedModules) return false;

        // Parse allowedModules if it's a string
        let modules = user.role.allowedModules;
        if (typeof modules === 'string') {
            try {
                modules = JSON.parse(modules);
            } catch {
                return false;
            }
        }

        // Admin/full access
        if (Array.isArray(modules) && modules.includes('*')) return true;

        return Array.isArray(modules) && modules.includes(moduleKey);
    };

    const getAllowedModules = (): string[] => {
        let modules = user?.role?.allowedModules || [];
        if (typeof modules === 'string') {
            try {
                modules = JSON.parse(modules);
            } catch {
                return [];
            }
        }
        return Array.isArray(modules) ? modules : [];
    };

    const isAdmin = (): boolean => {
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
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                login,
                logout,
                hasRole,
                hasAnyRole,
                canAccessModule,
                getAllowedModules,
                isAdmin
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
