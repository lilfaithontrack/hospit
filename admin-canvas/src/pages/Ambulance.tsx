import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ambulance as AmbulanceIcon, Phone, MapPin, Activity, Plus, FileText, CheckCircle2, Siren, PenLine, Trash2, Loader2 } from "lucide-react";
import { DispatchModal } from "@/components/ambulance/DispatchModal";
import io from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Added Tabs import
import { ambulanceService } from "@/services/facilityService"; // Assuming this service exists or using generic api

// Initialize socket connection
const socket = io("https://api.michutech.net");

interface AmbulanceData {
  id: string;
  plate_number: string;
  status: 'Available' | 'Busy' | 'Maintenance' | 'Inactive';
  vehicle_type: string;
  driver_name: string;
  driver_phone: string;
  service_level: 'Basic' | 'Advanced' | 'ICU';
  equipment_list: string[];
  current_location_lat?: number;
  current_location_lng?: number;
}

interface RequestData {
  id: string;
  request_id: string;
  status: string;
  pickup_address: string;
}

const equipmentOptions = [
  "Stretcher", "Oxygen Cylinder", "Defibrillator", "Suction Unit",
  "First Aid Kit", "BP Monitor", "Pulse Oximeter", "Ventilator",
  "ECG Machine", "Spinal Board", "Neck Collar", "IV Kit"
];

const serviceLevels = ["Basic", "Advanced", "ICU"];

const Ambulance = () => {
  const [ambulances, setAmbulances] = useState<AmbulanceData[]>([]);
  const [activeRequests, setActiveRequests] = useState<RequestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedAmbulance, setSelectedAmbulance] = useState<AmbulanceData | null>(null);

  const [formData, setFormData] = useState({
    plate_number: "",
    vehicle_type: "Van",
    status: "Available",
    driver_name: "",
    driver_phone: "",
    service_level: "Basic",
    equipment_list: [] as string[],
  });

  // Request Form State
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [requestForm, setRequestForm] = useState({
    requester_name: "",
    requester_phone: "",
    patient_name: "",
    patient_age: "",
    patient_gender: "Male",
    pickup_address: "",
    destination_address: "",
    priority: "Normal",
    service_type: "Emergency",
    notes: ""
  });

  const handleRequestSubmit = async () => {
    if (!requestForm.pickup_address || !requestForm.requester_name) {
      toast.error("Requester Name and Pickup Address are required");
      return;
    }

    try {
      setSubmitting(true);
      // Use publicRequest to simulate external request, or create a new method for internal admin requests
      // For now, using publicRequest for demonstration of the new feature
      await ambulanceService.publicRequest({
        ...requestForm,
        pickup_location_lat: 9.0, // Default/Mock for now
        pickup_location_lng: 38.74,
        patient_age: parseInt(requestForm.patient_age) || 0
      });
      toast.success("Ambulance request submitted successfully");
      setRequestDialogOpen(false);

      // Reset form
      setRequestForm({
        requester_name: "",
        requester_phone: "",
        patient_name: "",
        patient_age: "",
        patient_gender: "Male",
        pickup_address: "",
        destination_address: "",
        priority: "Normal",
        service_type: "Emergency",
        notes: ""
      });

      fetchData();
    } catch (error) {
      console.error("Request failed:", error);
      toast.error("Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  // Fetch data
  const fetchData = async () => {
    try {
      const [ambRes, reqRes] = await Promise.all([
        ambulanceService.getAll(),
        ambulanceService.getRequests()
      ]);

      // Parse equipment_list if it comes as a string from backend
      const parsedAmbulances = ambRes.data.map((amb: any) => ({
        ...amb,
        equipment_list: typeof amb.equipment_list === 'string' ? JSON.parse(amb.equipment_list) : (amb.equipment_list || []),
      }));

      setAmbulances(parsedAmbulances);
      setActiveRequests(reqRes.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load ambulance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Socket listeners
    socket.emit("join_tracking");

    socket.on("ambulance_location_updated", (data: { ambulanceId: string, lat: number, lng: number }) => {
      setAmbulances(prev => prev.map(amb =>
        amb.id === data.ambulanceId
          ? { ...amb, current_location_lat: data.lat, current_location_lng: data.lng, status: 'Busy' }
          : amb
      ));
    });

    socket.on("new_ambulance_request", (request: RequestData) => {
      toast.info(`New Ambulance Request: ${request.request_id}`);
      setActiveRequests(prev => [request, ...prev]);
    });

    socket.on("ambulance_assigned", () => {
      fetchData();
    });

    return () => {
      socket.off("ambulance_location_updated");
      socket.off("new_ambulance_request");
      socket.off("ambulance_assigned");
    };
  }, []);

  const resetForm = () => {
    setFormData({
      plate_number: "",
      vehicle_type: "Van",
      status: "Available",
      driver_name: "",
      driver_phone: "",
      service_level: "Basic",
      equipment_list: [],
    });
    setSelectedAmbulance(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (amb: AmbulanceData) => {
    setSelectedAmbulance(amb);
    setIsEditing(true);
    setFormData({
      plate_number: amb.plate_number,
      vehicle_type: amb.vehicle_type,
      status: amb.status,
      driver_name: amb.driver_name,
      driver_phone: amb.driver_phone,
      service_level: amb.service_level || "Basic",
      equipment_list: amb.equipment_list || [],
    });
    setDialogOpen(true);
  };

  const handleEquipmentChange = (item: string, checked: boolean) => {
    setFormData(prev => {
      const list = new Set(prev.equipment_list);
      if (checked) list.add(item);
      else list.delete(item);
      return { ...prev, equipment_list: Array.from(list) };
    });
  };

  const handleSubmit = async () => {
    if (!formData.plate_number || !formData.driver_name) {
      toast.error("Please fill required fields (Plate Number, Driver Name)");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        // Make sure equipment_list is sent as array, backend should handle stringify if needed or store as JSON
      };

      if (isEditing && selectedAmbulance) {
        await ambulanceService.update(selectedAmbulance.id, payload);
        toast.success("Ambulance updated successfully");
      } else {
        await ambulanceService.create(payload);
        toast.success("New ambulance added to fleet");
      }

      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Operation failed:", error);
      toast.error("Failed to save ambulance data");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, plate: string) => {
    if (!confirm(`Are you sure you want to remove ambulance ${plate}?`)) return;
    try {
      await ambulanceService.delete(id);
      toast.success("Ambulance removed");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete ambulance");
    }
  }


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return 'default';
      case 'Busy': return 'destructive';
      case 'Maintenance': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusIconColor = (status: string) => {
    switch (status) {
      case 'Available': return 'text-green-500';
      case 'Busy': return 'text-red-500';
      case 'Maintenance': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Ambulance" subtitle="Manage ambulance fleet and dispatch">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin h-8 w-8 text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Ambulance Fleet" subtitle="Manage vehicles, equipment, and dispatch">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Fleet</p>
                <p className="text-3xl font-bold">{ambulances.length}</p>
              </div>
              <AmbulanceIcon className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available</p>
                <p className="text-3xl font-bold text-green-600">
                  {ambulances.filter(a => a.status === 'Available').length}
                </p>
              </div>
              <Activity className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On Mission</p>
                <p className="text-3xl font-bold text-red-600">
                  {ambulances.filter(a => a.status === 'Busy').length}
                </p>
              </div>
              <Siren className="w-8 h-8 text-red-500 animate-pulse" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Requests</p>
                <p className="text-3xl font-bold text-orange-600">
                  {activeRequests.length}
                </p>
              </div>
              <MapPin className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <Button onClick={handleOpenCreate} className="gap-2">
            <Plus className="w-4 h-4" /> Add Ambulance
          </Button>
          <Button variant="secondary" onClick={() => setRequestDialogOpen(true)} className="gap-2">
            <Phone className="w-4 h-4" /> New Request
          </Button>
          <DispatchModal onDispatch={fetchData} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ambulances.map((ambulance) => (
          <Card key={ambulance.id} className="group overflow-hidden transition-all hover:shadow-md border-t-4 border-t-transparent hover:border-t-primary">
            <CardHeader className="pb-3 bg-muted/30">
              <CardTitle className="text-lg flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AmbulanceIcon className={`w-5 h-5 ${getStatusIconColor(ambulance.status)}`} />
                  {ambulance.plate_number}
                </span>
                <Badge variant={getStatusColor(ambulance.status) as any}>
                  {ambulance.status}
                </Badge>
              </CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{ambulance.service_level || 'Basic'}</Badge>
                <span className="text-xs">{ambulance.vehicle_type}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs">Driver</span>
                    <span className="font-medium">{ambulance.driver_name}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Phone</span>
                    <span className="font-medium">{ambulance.driver_phone}</span>
                  </div>
                </div>

                {/* Equipment Summary */}
                <div className="bg-muted/20 p-2 rounded text-xs">
                  <span className="text-muted-foreground block mb-1">Equipment ({ambulance.equipment_list?.length || 0})</span>
                  <div className="flex flex-wrap gap-1">
                    {ambulance.equipment_list?.slice(0, 3).map((item, i) => (
                      <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-background border text-muted-foreground">
                        {item}
                      </span>
                    ))}
                    {(ambulance.equipment_list?.length || 0) > 3 && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-muted text-muted-foreground">
                        +{(ambulance.equipment_list?.length || 0) - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {ambulance.current_location_lat !== undefined && ambulance.current_location_lat !== null && (
                  <div className="mt-2 pt-2 border-t flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3 text-primary" />
                    <span>
                      Lat: {Number(ambulance.current_location_lat).toFixed(4)},
                      Lng: {Number(ambulance.current_location_lng).toFixed(4)}
                    </span>
                  </div>
                )}

                <div className="pt-2 border-t flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleOpenEdit(ambulance)}>
                    <PenLine className="w-4 h-4 text-muted-foreground hover:text-primary" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleDelete(ambulance.id, ambulance.plate_number)}>
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {ambulances.length === 0 && (
          <div className="col-span-full border-2 border-dashed rounded-lg p-12 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <AmbulanceIcon className="w-10 h-10 opacity-20" />
            <p>No ambulances in fleet.</p>
            <Button variant="outline" onClick={handleOpenCreate}>Add First Vehicle</Button>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Ambulance" : "Add New Ambulance"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update fleet vehicle details and equipment." : "Register a new ambulance to the fleet."}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="details">Vehicle Details</TabsTrigger>
              <TabsTrigger value="equipment">Medical Equipment</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="plate">Plate Number *</Label>
                  <Input id="plate" placeholder="e.g. AMB-001" value={formData.plate_number} onChange={(e) => setFormData({ ...formData, plate_number: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Vehicle Type</Label>
                  <Select value={formData.vehicle_type} onValueChange={(v) => setFormData({ ...formData, vehicle_type: v })}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      {["Van", "Truck", "Helicopter", "SUV"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="driver">Driver Name *</Label>
                  <Input id="driver" placeholder="Driver's Full Name" value={formData.driver_name} onChange={(e) => setFormData({ ...formData, driver_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Driver Phone</Label>
                  <Input id="phone" placeholder="+251..." value={formData.driver_phone} onChange={(e) => setFormData({ ...formData, driver_phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service">Service Level</Label>
                  <Select value={formData.service_level} onValueChange={(v) => setFormData({ ...formData, service_level: v })}>
                    <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
                    <SelectContent>
                      {serviceLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Current Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      {['Available', 'Busy', 'Maintenance', 'Inactive'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="equipment" className="h-[300px] pr-2">
              <ScrollArea className="h-full">
                <div className="grid grid-cols-2 gap-3 p-1">
                  {equipmentOptions.map(item => (
                    <div key={item} className="flex items-center space-x-2 border p-2 rounded cursor-pointer hover:bg-muted/50">
                      <Checkbox
                        id={`eq-${item}`}
                        checked={formData.equipment_list.includes(item)}
                        onCheckedChange={(c) => handleEquipmentChange(item, c as boolean)}
                      />
                      <Label htmlFor={`eq-${item}`} className="cursor-pointer flex-1 text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="mt-2 text-xs text-muted-foreground flex items-center justify-between px-1">
                <span>{formData.equipment_list.length} items selected</span>
                <span className="text-blue-500">Auto-saves with form submit</span>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update Fleet" : "Add Vehicle"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Advanced Request Dialog */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>New Ambulance Request</DialogTitle>
            <DialogDescription>
              Create a new emergency or transport request. Public access enabled.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="requester" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="requester">Requester Info</TabsTrigger>
              <TabsTrigger value="patient">Patient Details</TabsTrigger>
              <TabsTrigger value="location">Location & Priority</TabsTrigger>
            </TabsList>

            <TabsContent value="requester" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="req_name">Requester Name *</Label>
                  <Input id="req_name" placeholder="Name of person calling" value={requestForm.requester_name} onChange={(e) => setRequestForm({ ...requestForm, requester_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="req_phone">Requester Phone</Label>
                  <Input id="req_phone" placeholder="Contact number" value={requestForm.requester_phone} onChange={(e) => setRequestForm({ ...requestForm, requester_phone: e.target.value })} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="patient" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pat_name">Patient Name</Label>
                  <Input id="pat_name" placeholder="Patient's Full Name" value={requestForm.patient_name} onChange={(e) => setRequestForm({ ...requestForm, patient_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pat_age">Age</Label>
                  <Input id="pat_age" type="number" placeholder="Age" value={requestForm.patient_age} onChange={(e) => setRequestForm({ ...requestForm, patient_age: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pat_gender">Gender</Label>
                  <Select value={requestForm.patient_gender} onValueChange={(v) => setRequestForm({ ...requestForm, patient_gender: v })}>
                    <SelectTrigger><SelectValue placeholder="Gender" /></SelectTrigger>
                    <SelectContent>
                      {["Male", "Female", "Other"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="location" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pickup">Pickup Address *</Label>
                  <Textarea id="pickup" placeholder="Detailed pickup location" value={requestForm.pickup_address} onChange={(e) => setRequestForm({ ...requestForm, pickup_address: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dest">Destination</Label>
                  <Textarea id="dest" placeholder="Hospital or destination" value={requestForm.destination_address} onChange={(e) => setRequestForm({ ...requestForm, destination_address: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={requestForm.priority} onValueChange={(v) => setRequestForm({ ...requestForm, priority: v })}>
                    <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                    <SelectContent>
                      {["Normal", "Urgent", "Critical"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="svc_type">Service Type</Label>
                  <Select value={requestForm.service_type} onValueChange={(v) => setRequestForm({ ...requestForm, service_type: v })}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      {["Emergency", "Transport", "Event"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="notes">Medical Notes</Label>
                  <Textarea id="notes" placeholder="Condition details..." value={requestForm.notes} onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })} />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleRequestSubmit} disabled={submitting} className={requestForm.priority === 'Critical' ? 'bg-red-600 hover:bg-red-700' : ''}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {activeRequests.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Active Requests</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground font-medium">
                <tr>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Requester</th>
                  <th className="px-4 py-3">Pickup Location</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {activeRequests.map(req => (
                  <tr key={req.id} className="bg-card">
                    <td className="px-4 py-3">
                      <Badge variant={req.priority === 'Critical' ? 'destructive' : req.priority === 'Urgent' ? 'secondary' : 'outline'}>
                        {req.priority || 'Normal'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{req.service_type || 'Emergency'}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={req.status === 'Pending' ? 'text-yellow-500 border-yellow-500' : ''}>
                        {req.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-medium block">{req.requester_name || 'Radio Dispatch'}</span>
                        <span className="text-xs text-muted-foreground">{req.requester_phone || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 truncate max-w-xs">{req.pickup_address}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="ghost">View Details</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Ambulance;
