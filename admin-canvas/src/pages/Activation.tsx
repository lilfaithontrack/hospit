import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldCheck, Server, Key, Copy, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";

const Activation: React.FC = () => {
  const [activationPassword, setActivationPassword] = useState<string>('');
  const [isActivating, setIsActivating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetchMachineId();
  }, []);

  const fetchMachineId = async () => {
    try {
      // We keep a dummy call or just remove it if not needed, 
      // but let's check connectivity
      await api.get('/license/machine-id');
    } catch (err) {
      console.error('Failed to connect to backend', err);
      setError('Could not connect to the local server. Is the backend running?');
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationPassword) return;

    setIsActivating(true);
    setError(null);

    try {
      await api.post('/license/activate', { key: activationPassword });
      setIsSuccess(true);
      toast.success('Product Activated Successfully!');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid Starter Key. Please try again.');
    } finally {
      setIsActivating(false);
    }
  };

  // removed machineId copy logic

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
        
        <div className="mb-8 text-center">
           <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-600/10 border border-red-600/20 mb-4">
             <ShieldCheck className="w-8 h-8 text-red-600" />
           </div>
           <h1 className="text-3xl font-bold text-white tracking-tight">System Activation</h1>
           <p className="text-zinc-400 mt-2">Medical Management System by Michu Tech</p>
        </div>

        <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-red-600 to-red-400" />
          
          <CardHeader>
            <CardTitle className="text-zinc-100 flex items-center gap-2">
              <Key className="w-5 h-5 text-red-600" />
              Software Activation
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Please enter the clinical-grade activation password provided by Michu Tech.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive" className="bg-red-950/50 border-red-900 text-red-400">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {isSuccess ? (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                <CheckCircle2 className="w-16 h-16 text-green-500 animate-bounce" />
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-white">Activation Successful</h3>
                  <p className="text-zinc-400">Welcome to MMS. Redirecting to login...</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleActivate} className="space-y-4">
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Activation Password</label>
                  <Input 
                    type="password"
                    placeholder="Enter password..."
                    value={activationPassword}
                    onChange={(e) => setActivationPassword(e.target.value)}
                    className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-700 focus:ring-red-600/50 h-12 text-lg font-mono text-center tracking-widest"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={isActivating || !activationPassword || !!error}
                  className="w-full bg-red-600 hover:bg-red-700 text-white h-12 text-lg font-semibold shadow-lg shadow-red-900/20 active:scale-[0.98] transition-all"
                >
                  {isActivating ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Activating...
                    </span>
                  ) : 'Activate Software'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 text-center text-zinc-500 text-xs flex flex-col gap-1">
          <p>&copy; 2024 Michu Tech Solutions. All Rights Reserved.</p>
          <p>Product ID: 2938-MMS-LOCAL</p>
        </div>
      </div>
    </div>
  );
};

export default Activation;
