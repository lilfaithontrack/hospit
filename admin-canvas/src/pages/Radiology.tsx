import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, Loader2, Scan, Monitor, MoreVertical, Eye, Edit, Trash2, Upload, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { radiologyService, medicalEquipmentService } from "@/services/diagnosticService";
import { patientService } from "@/services/patientService";
import { doctorService } from "@/services/doctorService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const statusStyles: Record<string, string> = {
  Ordered: "bg-info/10 text-info border-info/20",
  Scheduled: "bg-warning/10 text-warning border-warning/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  Completed: "bg-success/10 text-success border-success/20",
  Reported: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-muted text-muted-foreground border-border",
};

const statuses = ["Ordered", "Scheduled", "In Progress", "Completed", "Reported", "Cancelled"];
const examTypes = ["X-Ray", "CT Scan", "MRI", "Ultrasound", "Mammography", "Fluoroscopy", "PET Scan", "Bone Density"];
const priorities = ["Normal", "Urgent", "STAT"];
const bodyParts = ["Head", "Chest", "Abdomen", "Spine", "Pelvis", "Upper Extremity", "Lower Extremity", "Full Body"];

const Radiology = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [equipmentDialogOpen, setEquipmentDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("orders"); // orders, equipment

  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    exam_type: "",
    modality: "",
    body_part: "",
    laterality: "",
    priority: "Normal",
    clinical_indication: "",
    status: "Ordered",
    findings: "",
    impression: "",
    contrast_info: { type: "", volume: "" },
  });

  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Equipment Form State
  const [equipmentForm, setEquipmentForm] = useState({
    name: "",
    type: "Radiology",
    status: "Operational",
    location: "",
    serial_number: ""
  });
  const [editingEquipmentId, setEditingEquipmentId] = useState<string | null>(null);

  const handleOpenEquipmentDialog = (eq?: any) => {
    if (eq) {
      setEquipmentForm({
        name: eq.name,
        type: eq.type,
        status: eq.status,
        location: eq.location || "",
        serial_number: eq.serial_number || ""
      });
      setEditingEquipmentId(eq.id);
    } else {
      setEquipmentForm({
        name: "",
        type: "Radiology",
        status: "Operational",
        location: "",
        serial_number: ""
      });
      setEditingEquipmentId(null);
    }
    setEquipmentDialogOpen(true);
  };

  const handleSaveEquipment = async () => {
    if (!equipmentForm.name) {
      toast({ title: "Error", description: "Name is required", variant: "destructive" });
      return;
    }

    try {
      if (editingEquipmentId) {
        await medicalEquipmentService.update(editingEquipmentId, equipmentForm);
        toast({ title: "Success", description: "Equipment updated" });
      } else {
        await medicalEquipmentService.create(equipmentForm);
        toast({ title: "Success", description: "Equipment added" });
      }
      setEquipmentDialogOpen(false);
      fetchData();
    } catch (e) {
      toast({ title: "Error", description: "Failed to save equipment", variant: "destructive" });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async (orderId: string) => {
    if (!selectedFile) return;
    try {
      setUploading(true);
      const updatedOrder = await radiologyService.uploadImage(orderId, selectedFile);
      toast({ title: "Success", description: "Image uploaded successfully" });
      setSelectedFile(null);

      // Update local state to show image immediately
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(updatedOrder);
      }

      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, equipRes] = await Promise.all([
        radiologyService.getAll({ limit: 100 }),
        medicalEquipmentService.getAll({ type: 'Radiology' }).then(res => res.data || res),
      ]);
      setOrders(ordersRes.data || []);
      setEquipment(Array.isArray(equipRes) ? equipRes : []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load radiology data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLookups = async () => {
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        patientService.getAll({ limit: 200 }),
        doctorService.getAll({ limit: 100 }),
      ]);
      setPatients(patientsRes.data || []);
      setDoctors(doctorsRes.data || []);
    } catch (error) {
      console.error("Failed to load lookups:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      doctor_id: "",
      exam_type: "",
      modality: "",
      body_part: "",
      laterality: "",
      priority: "Normal",
      clinical_indication: "",
      status: "Ordered",
      findings: "",
      impression: "",
      contrast_info: { type: "", volume: "" },
    });
    setSelectedOrder(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (o: any) => {
    setSelectedOrder(o);
    setIsEditing(true);
    setFormData({
      patient_id: o.patient_id || "",
      doctor_id: o.doctor_id || o.ordering_physician_id || "",
      exam_type: o.exam_type || o.imaging_type || "",
      modality: o.modality || "X-Ray",
      body_part: o.body_part || "",
      laterality: o.laterality || "N/A",
      priority: o.priority || "Normal",
      clinical_indication: o.clinical_indication || o.indication || "",
      status: o.status || "Ordered",
      findings: o.findings || "",
      impression: o.impression || "",
      contrast_info: o.contrast_info || { type: "", volume: "" },
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (o: any) => {
    setSelectedOrder(o);
    setDeleteDialogOpen(true);
  };

  const handleOpenView = (o: any) => {
    setSelectedOrder(o);
    setViewDialogOpen(true);
  };

  const handleSubmit = async () => {
    // Different validation for creating vs editing
    if (isEditing) {
      // When editing, only status is required for basic update
      // findings and impression are optional but recommended
      if (!formData.status) {
        toast({ 
          title: "Status Required", 
          description: "Please select a status for this radiology order", 
          variant: "destructive" 
        });
        return;
      }
    } else {
      // When creating, all required fields must be filled
      const missingFields = [];
      if (!formData.patient_id) missingFields.push("Patient");
      if (!formData.doctor_id) missingFields.push("Ordering Physician");
      if (!formData.exam_type) missingFields.push("Exam Type");
      
      if (missingFields.length > 0) {
        toast({ 
          title: "Missing Required Fields", 
          description: `Please select: ${missingFields.join(", ")}`, 
          variant: "destructive" 
        });
        return;
      }
    }

    try {
      setSubmitting(true);

      if (isEditing && selectedOrder) {
        await radiologyService.update(selectedOrder.id, formData);
        toast({ title: "Success", description: "Radiology order updated successfully" });
      } else {
        await radiologyService.create(formData);
        toast({ title: "Success", description: "Imaging order placed successfully" });
      }

      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Operation failed",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedOrder) return;

    try {
      setSubmitting(true);
      await radiologyService.delete(selectedOrder.id);
      toast({ title: "Success", description: "Radiology order cancelled successfully" });
      setDeleteDialogOpen(false);
      setSelectedOrder(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete order",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.exam_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Radiology & Imaging</h1>
            <p className="text-muted-foreground">Manage radiology orders, results, and equipment</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> New Order
            </Button>
            <Button variant="outline" onClick={() => setActiveTab(activeTab === 'orders' ? 'equipment' : 'orders')}>
              <Monitor className="mr-2 h-4 w-4" />
              {activeTab === 'orders' ? 'Manage Equipment' : 'View Orders'}
            </Button>
          </div>
        </div>

        {activeTab === 'orders' ? (
          <>
            {/* Equipment Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {equipment.slice(0, 4).map((eq: any) => (
                <Card key={eq.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <Monitor className="w-6 h-6 text-muted-foreground" />
                      <Badge variant={eq.status === 'Operational' ? 'default' : 'destructive'}>
                        {eq.status}
                      </Badge>
                    </div>
                    <p className="font-medium">{eq.name}</p>
                    <p className="text-xs text-muted-foreground">{eq.location}</p>
                  </CardContent>
                </Card>
              ))}
              {equipment.length === 0 && !loading && (
                <Card className="col-span-4">
                  <CardContent className="pt-4 text-center text-muted-foreground">
                    No equipment data available
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search imaging orders..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button className="gap-2" onClick={handleOpenCreate}>
                <Plus className="w-4 h-4" />
                New Order
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Exam Type</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Ordered Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order) => (
                        <TableRow key={order.id} className="group">
                          <TableCell className="font-mono text-sm">{order.order_id}</TableCell>
                          <TableCell className="font-medium">{order.patient_name || 'Unknown'}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Scan className="w-4 h-4 text-muted-foreground" />
                              {order.exam_type}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={order.priority === 'Urgent' ? 'destructive' : 'secondary'}>
                              {order.priority || 'Normal'}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(order.ordered_date || order.created_at)}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={statusStyles[order.status] || ''}>
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="gap-2" onClick={() => handleOpenView(order)}>
                                  <Eye className="w-4 h-4" /> View Report
                                </DropdownMenuItem>
                                <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(order)}>
                                  <Edit className="w-4 h-4" /> Enter Report
                                </DropdownMenuItem>
                                <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(order)}>
                                  <Trash2 className="w-4 h-4" /> Cancel
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredOrders.length === 0 && !loading && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No imaging orders found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Create/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{isEditing ? "Update Radiology Order" : "New Imaging Order"}</DialogTitle>
                  <DialogDescription>
                    {isEditing ? "Update order status and enter report" : "Order a new imaging study"}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  {!isEditing && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="patient_id">Patient *</Label>
                        <Select value={formData.patient_id} onValueChange={(v) => setFormData({ ...formData, patient_id: v })}>
                          <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                          <SelectContent className="max-h-60">
                            {patients.map((p) => (
                              <SelectItem key={p.id} value={p.id}>{p.name} ({p.patient_id})</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="doctor_id">Ordering Physician *</Label>
                        <Select value={formData.doctor_id} onValueChange={(v) => setFormData({ ...formData, doctor_id: v })}>
                          <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                          <SelectContent className="max-h-60">
                            {doctors.map((d) => (
                              <SelectItem key={d.id} value={d.id}>Dr. {d.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="exam_type">Exam Type *</Label>
                          <Select value={formData.exam_type} onValueChange={(v) => setFormData({ ...formData, exam_type: v })}>
                            <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                            <SelectContent>
                              {examTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="modality">Modality</Label>
                          <Select value={formData.modality} onValueChange={(v) => setFormData({ ...formData, modality: v })}>
                            <SelectTrigger><SelectValue placeholder="Select modality" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="X-Ray">X-Ray</SelectItem>
                              <SelectItem value="CT">CT Scan</SelectItem>
                              <SelectItem value="MRI">MRI</SelectItem>
                              <SelectItem value="Ultrasound">Ultrasound</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="body_part">Body Part</Label>
                          <Select value={formData.body_part} onValueChange={(v) => setFormData({ ...formData, body_part: v })}>
                            <SelectTrigger><SelectValue placeholder="Select part" /></SelectTrigger>
                            <SelectContent>
                              {bodyParts.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="laterality">Laterality</Label>
                          <Select value={formData.laterality} onValueChange={(v) => setFormData({ ...formData, laterality: v })}>
                            <SelectTrigger><SelectValue placeholder="Select side" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Left">Left</SelectItem>
                              <SelectItem value="Right">Right</SelectItem>
                              <SelectItem value="Bilateral">Bilateral</SelectItem>
                              <SelectItem value="N/A">N/A</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2 border p-3 rounded-md bg-muted/20">
                        <Label>Contrast Information</Label>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div className="space-y-1">
                            <Label htmlFor="contrast_type" className="text-xs">Type</Label>
                            <Input
                              id="contrast_type"
                              placeholder="e.g. Iodine, Gadolinium"
                              value={formData.contrast_info?.type || ''}
                              onChange={(e) => setFormData({ ...formData, contrast_info: { ...formData.contrast_info, type: e.target.value } })}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="contrast_volume" className="text-xs">Volume (ml)</Label>
                            <Input
                              id="contrast_volume"
                              type="number"
                              placeholder="e.g. 50"
                              value={formData.contrast_info?.volume || ''}
                              onChange={(e) => setFormData({ ...formData, contrast_info: { ...formData.contrast_info, volume: e.target.value } })}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="priority">Priority</Label>
                        <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                          <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
                          <SelectContent>
                            {priorities.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="clinical_indication">Clinical Indication</Label>
                        <Textarea
                          id="clinical_indication"
                          value={formData.clinical_indication}
                          onChange={(e) => setFormData({ ...formData, clinical_indication: e.target.value })}
                          placeholder="Reason for imaging"
                          rows={2}
                        />
                      </div>
                    </>
                  )}
                  {isEditing && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                          <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                          <SelectContent>
                            {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Image Upload Section */}
                      <div className="space-y-2 border p-3 rounded-md bg-muted/20">
                        <Label>Diagnostic Images</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="bg-white"
                          />
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={!selectedFile || uploading}
                            onClick={() => selectedOrder && handleUpload(selectedOrder.id)}
                          >
                            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          </Button>
                        </div>
                        {selectedOrder?.image_paths && (
                          <div className="flex gap-2 mt-2 overflow-x-auto py-2">
                            {(typeof selectedOrder.image_paths === 'string'
                              ? JSON.parse(selectedOrder.image_paths)
                              : selectedOrder.image_paths).map((path: string, idx: number) => (
                                <div key={idx} className="relative group border rounded overflow-hidden w-20 h-20 flex-shrink-0">
                                  <img
                                    src={`https://api.michutech.net/${path}`}
                                    alt="Scan"
                                    className="w-full h-full object-cover"
                                  />
                                  <a
                                    href={`https://api.michutech.net/${path}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </a>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="findings">Findings</Label>
                        <Textarea
                          id="findings"
                          value={formData.findings}
                          onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                          placeholder="Describe findings from the imaging study"
                          rows={4}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="impression">Impression</Label>
                        <Textarea
                          id="impression"
                          value={formData.impression}
                          onChange={(e) => setFormData({ ...formData, impression: e.target.value })}
                          placeholder="Summary impression/diagnosis"
                          rows={2}
                        />
                      </div>
                    </>
                  )}
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleSubmit} disabled={submitting}>
                    {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {isEditing ? "Save Report" : "Place Order"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* View Report Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Radiology Report</DialogTitle>
                  <DialogDescription>
                    Order ID: {selectedOrder?.order_id} | Status: <Badge variant="outline">{selectedOrder?.status}</Badge>
                  </DialogDescription>
                </DialogHeader>

                {selectedOrder && (
                  <div className="space-y-6">
                    {/* Patient & Provider Info */}
                    <div className="grid grid-cols-2 gap-4 border-b pb-4">
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Patient</h4>
                        <p className="font-medium">{selectedOrder.patient_name}</p>
                        <p className="text-sm text-muted-foreground">ID: {selectedOrder.patient_code}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Ordering Physician</h4>
                        <p className="font-medium">Dr. {selectedOrder.physician_name || 'Unknown'}</p>
                      </div>
                    </div>

                    {/* Study Info */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-b pb-4">
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Type</h4>
                        <p>{selectedOrder.imaging_type || selectedOrder.exam_type}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Modality</h4>
                        <p>{selectedOrder.modality || 'X-Ray'}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Body Part</h4>
                        <p>{selectedOrder.body_part || 'N/A'} ({selectedOrder.laterality || 'N/A'})</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Priority</h4>
                        <Badge variant={selectedOrder.priority === 'Urgent' ? 'destructive' : 'secondary'}>
                          {selectedOrder.priority || 'Normal'}
                        </Badge>
                      </div>
                    </div>

                    {/* Clinical Info */}
                    <div className="space-y-2 border-b pb-4">
                      <h4 className="text-sm font-semibold text-muted-foreground">Clinical Indication</h4>
                      <p className="text-sm">{selectedOrder.indication || selectedOrder.clinical_indication || 'None provided'}</p>

                      {selectedOrder.contrast_info && selectedOrder.contrast_info.type && (
                        <div className="mt-2 text-sm bg-muted/20 p-2 rounded">
                          <span className="font-semibold">Contrast:</span> {selectedOrder.contrast_info.type} ({selectedOrder.contrast_info.volume || 'N/A'} ml)
                        </div>
                      )}
                    </div>

                    {/* Images */}
                    {(selectedOrder.image_paths || selectedOrder.image_urls) && (
                      <div className="space-y-2 border-b pb-4">
                        <h4 className="text-sm font-semibold text-muted-foreground">Diagnostic Images</h4>
                        <div className="flex gap-2 overflow-x-auto py-2">
                          {/* Handle both potential fields for robustness */}
                          {(() => {
                            let images = [];
                            try {
                              if (typeof selectedOrder.image_paths === 'string') images = JSON.parse(selectedOrder.image_paths);
                              else if (Array.isArray(selectedOrder.image_paths)) images = selectedOrder.image_paths;
                              else if (typeof selectedOrder.image_urls === 'string') images = JSON.parse(selectedOrder.image_urls);
                              else if (Array.isArray(selectedOrder.image_urls)) images = selectedOrder.image_urls;
                            } catch (e) { images = []; }

                            return images.length > 0 ? images.map((path: string, idx: number) => (
                              <div key={idx} className="relative group border rounded overflow-hidden w-32 h-32 flex-shrink-0">
                                <img
                                  src={`https://api.michutech.net/${path}`}
                                  alt={`Scan ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <a
                                  href={`https://api.michutech.net/${path}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white"
                                >
                                  <Eye className="w-6 h-6" />
                                </a>
                              </div>
                            )) : <p className="text-sm text-muted-foreground italic">No images attached</p>
                          })()}
                        </div>
                      </div>
                    )}

                    {/* Report */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Findings</h4>
                        <p className="text-sm whitespace-pre-wrap mt-1 p-3 bg-muted/10 rounded-md min-h-[100px]">
                          {selectedOrder.findings || 'No findings entered.'}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground">Impression</h4>
                        <p className="text-sm font-medium whitespace-pre-wrap mt-1 p-3 bg-muted/10 rounded-md">
                          {selectedOrder.impression || 'No impression entered.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <DialogFooter>
                  <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <DeleteConfirmDialog
              open={deleteDialogOpen}
              onOpenChange={setDeleteDialogOpen}
              onConfirm={handleDelete}
              title="Cancel Imaging Order"
              description={`Are you sure you want to cancel the ${selectedOrder?.exam_type} order for ${selectedOrder?.patient_name}?`}
              loading={submitting}
            />
          </>
        ) : (
          /* Equipment Management Tab */
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-muted/20 p-4 rounded-lg border">
              <div>
                <h2 className="text-xl font-semibold">Equipment Inventory</h2>
                <p className="text-sm text-muted-foreground">Manage radiology machines and their operational status</p>
              </div>
              <Button onClick={() => {
                handleOpenEquipmentDialog();
              }}>
                <Plus className="mr-2 h-4 w-4" /> Add Equipment
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {equipment.length === 0 ? (
                <div className="col-span-3 text-center py-12 bg-white rounded-lg border border-dashed">
                  <Monitor className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-3" />
                  <h3 className="text-lg font-medium">No Equipment Found</h3>
                  <p className="text-muted-foreground">Add your first radiology machine to get started.</p>
                </div>
              ) : equipment.map(item => (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg">{item.name}</h3>
                          <Badge variant="outline">{item.type}</Badge>
                        </div>
                        <Badge variant={item.status === 'Operational' ? 'default' : item.status === 'Maintenance' ? 'secondary' : 'destructive'} className="mt-2">
                          {item.status}
                        </Badge>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            handleOpenEquipmentDialog(item);
                          }}>
                            <Edit className="mr-2 h-4 w-4" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={async () => {
                            if (confirm('Delete equipment?')) {
                              await medicalEquipmentService.delete(item.id);
                              fetchData();
                            }
                          }}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Location:</span>
                        <span className="font-medium">{item.location || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Serial No:</span>
                        <span className="font-mono text-xs">{item.serial_number || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Last Service:</span>
                        <span>{item.last_maintenance_date ? new Date(item.last_maintenance_date).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Add/Edit Equipment Dialog */}
            <Dialog open={equipmentDialogOpen} onOpenChange={setEquipmentDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingEquipmentId ? 'Edit Equipment' : 'Add New Equipment'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={equipmentForm.name}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
                      placeholder="E.g. MRI Scanner 1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={equipmentForm.type}
                        onValueChange={(v) => setEquipmentForm({ ...equipmentForm, type: v })}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Radiology">Radiology</SelectItem>
                          <SelectItem value="Lab">Lab</SelectItem>
                          <SelectItem value="Operation Theater">Operation Theater</SelectItem>
                          <SelectItem value="General">General</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select
                        value={equipmentForm.status}
                        onValueChange={(v) => setEquipmentForm({ ...equipmentForm, status: v })}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Operational">Operational</SelectItem>
                          <SelectItem value="Maintenance">Maintenance</SelectItem>
                          <SelectItem value="Broken">Broken</SelectItem>
                          <SelectItem value="Decommissioned">Decommissioned</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      value={equipmentForm.location}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, location: e.target.value })}
                      placeholder="Room number or wing"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Serial Number</Label>
                    <Input
                      value={equipmentForm.serial_number}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, serial_number: e.target.value })}
                      placeholder="Manufacturer Serial No."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setEquipmentDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleSaveEquipment}>Save Equipment</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Radiology;
