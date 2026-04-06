/**
 * Protected Route Component
 * Redirects unauthenticated users to login
 * Checks module-based access permissions
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredModule?: string;
    allowedRoles?: string[];  // Legacy support
}

export function ProtectedRoute({ children, requiredModule, allowedRoles = [] }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading, canAccessModule, hasAnyRole, isAdmin } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check module-based access (new system)
    if (requiredModule) {
        if (!canAccessModule(requiredModule)) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    // Check role-based access (legacy support)
    if (allowedRoles.length > 0 && !isAdmin()) {
        if (!hasAnyRole(allowedRoles)) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return <>{children}</>;
}
