/**
 * Unauthorized Page
 * Shown when user tries to access a module they don't have permission for
 */
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Home, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const Unauthorized = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMDVlYTYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>

            <Card className="w-full max-w-md relative z-10 bg-slate-900/90 border-slate-700 shadow-2xl backdrop-blur-sm">
                <CardHeader className="text-center space-y-4 pb-6">
                    <div className="flex justify-center">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/25">
                            <ShieldAlert className="w-10 h-10 text-white" />
                        </div>
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold text-white">Access Denied</CardTitle>
                        <CardDescription className="text-slate-400 mt-2">
                            You don't have permission to access this page.
                        </CardDescription>
                    </div>
                </CardHeader>

                <CardContent className="space-y-6">
                    {user && (
                        <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                            <p className="text-sm text-slate-400">Logged in as:</p>
                            <p className="font-medium text-white">{user.staffName || user.email}</p>
                            <p className="text-sm text-slate-400">Role: {user.role?.name || 'Unknown'}</p>
                        </div>
                    )}

                    <p className="text-sm text-slate-400 text-center">
                        Your current role does not have access to this module.
                        Please contact your administrator if you believe this is an error.
                    </p>

                    <div className="flex flex-col gap-3">
                        <Button
                            onClick={() => navigate('/')}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold"
                        >
                            <Home className="w-4 h-4 mr-2" />
                            Go to Dashboard
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => navigate(-1)}
                            className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Go Back
                        </Button>
                    </div>

                    <div className="text-center">
                        <button
                            onClick={() => {
                                logout();
                                navigate('/login');
                            }}
                            className="text-sm text-slate-500 hover:text-cyan-400 transition-colors"
                        >
                            Switch Account
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Unauthorized;
