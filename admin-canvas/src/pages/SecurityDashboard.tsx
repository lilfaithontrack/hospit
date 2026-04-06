import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { securityService, SecurityCamera, SecurityVisitor, SecurityIncident } from '../services/securityService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Camera, Users, ShieldAlert, Plus, Settings, Trash2 } from 'lucide-react';
import { CameraFormDialog } from '../components/forms/CameraFormDialog';
import { useToast } from "@/components/ui/use-toast";

const SecurityDashboard = () => {
    const [cameras, setCameras] = useState<SecurityCamera[]>([]);
    const [visitors, setVisitors] = useState<SecurityVisitor[]>([]);
    const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
    const [cameraModalOpen, setCameraModalOpen] = useState(false);
    const [selectedCamera, setSelectedCamera] = useState<SecurityCamera | null>(null);
    const { toast } = useToast();

    const fetchData = async () => {
        try {
            const [camRes, visRes, incRes] = await Promise.all([
                securityService.getCameras(),
                securityService.getVisitors(),
                securityService.getIncidents()
            ]);
            setCameras(camRes.data || []);
            setVisitors(visRes.data || []);
            setIncidents(incRes.data || []);
        } catch (error) {
            console.error("Failed to fetch security data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCameraSubmit = async (data: any) => {
        try {
            if (selectedCamera) {
                await securityService.updateCamera(selectedCamera.id, data);
                toast({ title: "Updated", description: "Camera configuration updated." });
            } else {
                await securityService.addCamera(data);
                toast({ title: "Success", description: "Camera added successfully." });
            }
            setCameraModalOpen(false);
            fetchData();
        } catch (e) {
            toast({ variant: "destructive", title: "Error", description: "Failed to save camera." });
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this camera configuration?")) return;
        try {
            await securityService.deleteCamera(id);
            toast({ title: "Deleted", description: "Camera removed." });
            fetchData();
        } catch (e) {
            toast({ variant: "destructive", title: "Error", description: "Failed to delete camera." });
        }
    };

    return (
        <AdminLayout title="Security Operations" subtitle="Surveillance and Access Control">
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    {/* Header Actions */}
                    <div className="flex gap-2">
                        <Button onClick={() => { setSelectedCamera(null); setCameraModalOpen(true); }} className="gap-2">
                            <Plus className="w-4 h-4" /> Add Camera
                        </Button>
                        <Button variant="destructive" className="gap-2">
                            <ShieldAlert className="w-4 h-4" /> Report Incident
                        </Button>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Cameras</CardTitle>
                            <Camera className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{cameras.filter(c => c.status === 'Online').length}</div>
                            <p className="text-xs text-muted-foreground">Total: {cameras.length}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Visitors On-Site</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{visitors.filter(v => !v.check_out_time).length}</div>
                            <p className="text-xs text-muted-foreground">Total Today: {visitors.length}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Open Incidents</CardTitle>
                            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{incidents.filter(i => i.status === 'Open').length}</div>
                            <p className="text-xs text-muted-foreground">Investigating: {incidents.filter(i => i.status === 'Under Investigation').length}</p>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="cameras" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="cameras">Live Matrix</TabsTrigger>
                        <TabsTrigger value="visitors">Visitors Log</TabsTrigger>
                        <TabsTrigger value="incidents">Incidents</TabsTrigger>
                    </TabsList>

                    <TabsContent value="cameras" className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {cameras.map(cam => (
                                <Card key={cam.id} className="overflow-hidden border-2 border-transparent hover:border-primary/50 transition-all group">
                                    <CardHeader className="p-3 bg-muted/30 flex flex-row justify-between items-center">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-sm">{cam.name}</span>
                                            <span className="text-xs text-muted-foreground">{cam.location}</span>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <div className={`w-2 h-2 rounded-full ${cam.status === 'Online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'} mr-2`} />
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setSelectedCamera(cam); setCameraModalOpen(true); }}>
                                                <Settings className="w-3 h-3" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(cam.id)}>
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-0 bg-black relative aspect-video">
                                        {/* Placeholder for Video Stream */}
                                        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                                            <div className="text-center">
                                                <Camera className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                <p className="text-xs">{cam.ip_address}</p>
                                                <p className="text-[10px] uppercase opacity-70">{cam.protocol || 'RTSP'}</p>
                                            </div>
                                        </div>
                                        <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/60 rounded text-[10px] text-white font-mono">
                                            REC
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            {cameras.length === 0 && (
                                <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                                    No cameras configured. Click "Add Camera" to setup a stream.
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="visitors">
                        {/* Previous visitor table code... (Truncated for brevity, keeping existing if possible or replacing) */}
                        <Card>
                            <CardContent className="p-0">
                                <div className="rounded-md border">
                                    <table className="w-full text-sm">
                                        <thead className="bg-muted/50">
                                            <tr>
                                                <th className="p-2 text-left">Name</th>
                                                <th className="p-2 text-left">Purpose</th>
                                                <th className="p-2 text-left">Contact</th>
                                                <th className="p-2 text-left">Entry</th>
                                                <th className="p-2 text-left">Exit</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visitors.map(visitor => (
                                                <tr key={visitor.id} className="border-t">
                                                    <td className="p-2 font-medium">{visitor.visitor_name}</td>
                                                    <td className="p-2">{visitor.purpose}</td>
                                                    <td className="p-2">{visitor.phone}</td>
                                                    <td className="p-2">{new Date(visitor.check_in_time).toLocaleTimeString()}</td>
                                                    <td className="p-2">{visitor.check_out_time ? new Date(visitor.check_out_time).toLocaleTimeString() : '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="incidents">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="space-y-4">
                                    {incidents.map(incident => (
                                        <div key={incident.id} className="flex items-center justify-between border-b pb-4">
                                            <div>
                                                <h4 className="font-semibold">{incident.incident_type}</h4>
                                                <p className="text-sm text-gray-500">{incident.description}</p>
                                                <span className="text-xs text-muted-foreground">{new Date(incident.created_at || '').toLocaleString()}</span>
                                            </div>
                                            <Badge variant={incident.severity === 'Critical' ? 'destructive' : incident.severity === 'Major' ? 'default' : 'outline'}>
                                                {incident.severity}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            <CameraFormDialog
                open={cameraModalOpen}
                onOpenChange={setCameraModalOpen}
                initialData={selectedCamera}
                onSubmit={handleCameraSubmit}
            />
        </AdminLayout>
    );
};

export default SecurityDashboard;
