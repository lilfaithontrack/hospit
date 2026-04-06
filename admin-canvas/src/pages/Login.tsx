/**
 * Login Page
 * Dreamers HMS Hospital Management System
 * Staff login with role selection
 */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, Lock, Mail, AlertCircle, Eye, EyeOff, Shield, Stethoscope, Heart, Pill, FlaskConical, BarChart3, Users, ChevronDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { staffRoleService, StaffRole } from '@/services/staffRoleService';

// Role icons mapping
const roleIcons: Record<string, any> = {
    'Administrator': Shield,
    'Doctor': Stethoscope,
    'Nurse': Heart,
    'Receptionist': Mail,
    'Pharmacist': Pill,
    'Lab Technician': FlaskConical,
    'Radiologist': Activity,
    'Accountant': BarChart3,
};

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRoleId, setSelectedRoleId] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingRoles, setIsLoadingRoles] = useState(true);
    const [error, setError] = useState('');
    const [roles, setRoles] = useState<StaffRole[]>([]);

    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { toast } = useToast();

    const from = (location.state as any)?.from?.pathname || '/';

    // Fetch available roles on mount
    useEffect(() => {
        const fetchRoles = async () => {
            setIsLoadingRoles(true);
            try {
                const activeRoles = await staffRoleService.getActiveRoles();
                setRoles(activeRoles);
            } catch (err) {
                console.error('Failed to load roles:', err);
                toast({
                    title: 'Warning',
                    description: 'Could not load staff roles. Some features may be limited.',
                    variant: 'destructive',
                });
            } finally {
                setIsLoadingRoles(false);
            }
        };
        fetchRoles();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validate role selection
        if (!selectedRoleId) {
            setError('Please select your staff role');
            return;
        }

        setIsLoading(true);

        try {
            await login(email, password);
            toast({
                title: 'Login Successful',
                description: 'Welcome to Dreamers HMS',
            });
            navigate(from, { replace: true });
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setIsLoading(false);
        }
    };

    // Get selected role info for display
    const selectedRole = roles.find(r => r.id === selectedRoleId);
    const SelectedRoleIcon = selectedRole ? (roleIcons[selectedRole.name] || Shield) : Users;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMDVlYTYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>

            <Card className="w-full max-w-md relative z-10 bg-slate-900/90 border-slate-700 shadow-2xl backdrop-blur-sm">
                <CardHeader className="text-center space-y-4 pb-6">
                    {/* Logo */}
                    <div className="flex justify-center">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
                            <Activity className="w-10 h-10 text-white" />
                        </div>
                    </div>
                    <div>
                        <CardTitle className="text-3xl font-bold text-white">HMS</CardTitle>
                        <p className="text-cyan-400 font-semibold text-lg tracking-wider">Dreamers HMS</p>
                    </div>
                    <CardDescription className="text-slate-400">
                        Hospital Management System
                    </CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-5">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-center gap-2 text-red-400">
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                <span className="text-sm">{error}</span>
                            </div>
                        )}

                        {/* Staff Role Selector */}
                        <div className="space-y-2">
                            <Label htmlFor="role" className="text-slate-300 flex items-center gap-2">
                                <Users className="h-4 w-4 text-cyan-400" />
                                Select Your Staff Role
                            </Label>
                            <Select
                                value={selectedRoleId}
                                onValueChange={setSelectedRoleId}
                                disabled={isLoadingRoles}
                            >
                                <SelectTrigger
                                    id="role"
                                    className="w-full bg-slate-800 border-slate-700 text-white focus:border-cyan-500 focus:ring-cyan-500 h-12"
                                >
                                    <SelectValue placeholder={isLoadingRoles ? "Loading roles..." : "Choose your role..."}>
                                        {selectedRole && (
                                            <div className="flex items-center gap-2">
                                                <SelectedRoleIcon className="h-4 w-4 text-cyan-400" />
                                                <span>{selectedRole.name}</span>
                                            </div>
                                        )}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-slate-700">
                                    {roles.map((role) => {
                                        const Icon = roleIcons[role.name] || Shield;
                                        return (
                                            <SelectItem
                                                key={role.id}
                                                value={role.id}
                                                className="text-white hover:bg-slate-700 focus:bg-slate-700 cursor-pointer"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Icon className="h-4 w-4 text-cyan-400" />
                                                    <span>{role.name}</span>
                                                </div>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {selectedRole?.description && (
                                <p className="text-xs text-slate-500 mt-1 px-1">
                                    {selectedRole.description}
                                </p>
                            )}
                        </div>

                        {/* Email Field */}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-300">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="staff@hospital.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="pl-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-slate-300">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-10 pr-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="flex flex-col gap-4">
                        <Button
                            type="submit"
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold h-11 shadow-lg shadow-cyan-500/25"
                            disabled={isLoading || !selectedRoleId}
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    Signing in...
                                </div>
                            ) : (
                                'Sign In'
                            )}
                        </Button>

                        <p className="text-xs text-slate-500 text-center">
                            Contact your administrator for login credentials
                        </p>
                    </CardFooter>
                </form>
            </Card>

            {/* Footer */}
            <p className="absolute bottom-4 text-slate-500 text-sm">
                © 2026 Dreamers HMS. All rights reserved.
            </p>
        </div>
    );
}
