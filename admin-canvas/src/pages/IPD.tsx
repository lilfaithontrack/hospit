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
import { Plus, Search, Loader2, Bed, Users, LogOut, MoreVertical, Eye, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ipdService } from "@/services/admissionService";
import { patientService } from "@/services/patientService";
import { doctorService } from "@/services/doctorService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const statusStyles: Record<string, string> = {
  Admitted: "bg-info/10 text-info border-info/20",
  Active: "bg-success/10 text-success border-success/20",
  Discharged: "bg-muted text-muted-foreground border-border",
  Transferred: "bg-warning/10 text-warning border-warning/20",
};

const statuses = ["Admitted", "Active", "Transferred", "Discharged"];

const IPD = () => {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [availableBeds, setAvailableBeds] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");

  // Create unique list of statuses from actual data + default options
  const defaultStatuses = ["Admitted", "Active", "Discharged", "Transferred"];
  const dynamicStatuses = Array.from(new Set(admissions.map(a => a.status).filter(Boolean)));
  const statuses = Array.from(new Set([...defaultStatuses, ...dynamicStatuses]));

  const [dischargeDialogOpen, setDischargeDialogOpen] = useState(false);
  const [dischargeData, setDischargeData] = useState({
    discharge_type: "Normal",
    discharge_summary: ""
  });
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    bed_id: "",
    admission_date: new Date().toISOString().split("T")[0],
    admission_reason: "",
    diagnosis: "",
    status: "Admitted",
    // Medical Fields
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_relation: "",
    height: "",
    weight: "",
    bp: "",
    pulse: "",
    temperature: "",
    spo2: "",
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await ipdService.getAll({ limit: 100 });
      setAdmissions(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load IPD admissions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLookups = async () => {
    try {
      const [patientsRes, doctorsRes, bedsRes] = await Promise.all([
        patientService.getAll({ limit: 200 }),
        doctorService.getAll({ limit: 100 }),
        ipdService.getAvailableBeds(),
      ]);
      setPatients(patientsRes.data || []);
      setDoctors(doctorsRes.data || []);
      setAvailableBeds(bedsRes || []);
    } catch (error) {
      console.error("Failed to load lookups:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      doctor_id: "",
      bed_id: "",
      admission_date: new Date().toISOString().split("T")[0],
      admission_reason: "",
      diagnosis: "",
      status: "Admitted",
      emergency_contact_name: "",
      emergency_contact_phone: "",
      emergency_contact_relation: "",
      height: "",
      weight: "",
      bp: "",
      pulse: "",
      temperature: "",
      spo2: "",
    });
    setSelectedAdmission(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (a: any) => {
    setSelectedAdmission(a);
    setIsEditing(true);
    setFormData({
      patient_id: a.patient_id || "",
      doctor_id: a.attending_doctor_id || a.doctor_id || "", // backend returns attending_doctor_id
      bed_id: a.bed_id || "",
      admission_date: a.admission_date?.split("T")[0] || new Date().toISOString().split("T")[0],
      admission_reason: a.admission_reason || "",
      diagnosis: a.admitting_diagnosis || a.diagnosis || "", // backend returns admitting_diagnosis
      status: a.status || "Admitted",
      emergency_contact_name: a.emergency_contact_name || "",
      emergency_contact_phone: a.emergency_contact_phone || "",
      emergency_contact_relation: a.emergency_contact_relation || "",
      height: a.height || "",
      weight: a.weight || "",
      bp: a.bp || "",
      pulse: a.pulse || "",
      temperature: a.temperature || "",
      spo2: a.spo2 || "",
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (a: any) => {
    setSelectedAdmission(a);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // For new admissions, patient and doctor are required.
    // For updates, they might be read-only/hidden, but state should still have them.
    if (!isEditing && (!formData.patient_id || !formData.doctor_id)) {
      toast({ title: "Error", description: "Please select patient and doctor", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);

      if (isEditing && selectedAdmission) {
        await ipdService.update(selectedAdmission.id, formData);
        toast({ title: "Success", description: "Admission updated successfully" });
      } else {
        await ipdService.create(formData);
        toast({ title: "Success", description: "Patient admitted successfully" });
      }

      setDialogOpen(false);
      resetForm();
      await fetchData(); // Refresh list and stats
      await fetchLookups(); // Refresh available beds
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
    if (!selectedAdmission) return;

    try {
      setSubmitting(true);
      await ipdService.delete(selectedAdmission.id);
      toast({ title: "Success", description: "Admission deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedAdmission(null);
      await fetchData(); // Refresh list and stats
      await fetchLookups(); // Refresh available beds
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete admission",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };
  const handleOpenDischarge = (a: any) => {
    setSelectedAdmission(a);
    setDischargeData({
      discharge_type: "Normal",
      discharge_summary: ""
    });
    setDischargeDialogOpen(true);
  };

  const handleDischargeSubmit = async () => {
    if (!selectedAdmission) return;

    try {
      setSubmitting(true);
      await ipdService.discharge(selectedAdmission.id, dischargeData);
      toast({ title: "Success", description: "Patient discharged successfully" });

      setDischargeDialogOpen(false);
      await fetchData(); // Refresh list and stats
      await fetchLookups(); // Refresh available beds
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to discharge patient",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAdmissions = admissions.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (a.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.admission_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.admission_number?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <AdminLayout title="IPD" subtitle="Inpatient Department - Admitted Patients">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Admitted</p>
                <p className="text-3xl font-bold">{admissions.length}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-3xl font-bold text-success">
                  {admissions.filter(a => a.status === 'Active' || a.status === 'Admitted').length}
                </p>
              </div>
              <Bed className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Discharge</p>
                <p className="text-3xl font-bold text-warning">
                  {admissions.filter(a => a.discharge_date && !a.actual_discharge).length}
                </p>
              </div>
              <LogOut className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search admissions..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button className="gap-2" onClick={handleOpenCreate}>
            <Plus className="w-4 h-4" />
            New Admission
          </Button>
        </div>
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
                  <TableHead>Admission No.</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Ward/Bed</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Admission Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAdmissions.map((admission) => (
                  <TableRow key={admission.id} className="group">
                    <TableCell className="font-mono text-sm">{admission.admission_id || admission.admission_number}</TableCell>
                    <TableCell className="font-medium">{admission.patient_name || 'Unknown'}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{admission.ward_name || 'N/A'} / {admission.bed_number || 'N/A'}</Badge>
                    </TableCell>
                    <TableCell>{admission.doctor_name || 'Unassigned'}</TableCell>
                    <TableCell>{formatDate(admission.admission_date)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[admission.status] || ''}>
                        {admission.status}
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
                          <DropdownMenuItem className="gap-2">
                            <Eye className="w-4 h-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(admission)}>
                            <Edit className="w-4 h-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(admission)}>
                            <Trash2 className="w-4 h-4" /> Delete
                          </DropdownMenuItem>
                          {admission.status === 'Active' || admission.status === 'Admitted' ? (
                            <DropdownMenuItem className="gap-2 text-warning" onClick={() => handleOpenDischarge(admission)}>
                              <LogOut className="w-4 h-4" /> Discharge
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredAdmissions.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No admissions found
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
            <DialogTitle>{isEditing ? "Update Admission" : "New IPD Admission"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update admission details" : "Admit a patient to inpatient department"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4 px-1">
            {/* Admission Details */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Admission Details</h3>
              <div className="grid grid-cols-2 gap-4">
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
                  <Label htmlFor="doctor_id">Attending Doctor *</Label>
                  <Select value={formData.doctor_id} onValueChange={(v) => setFormData({ ...formData, doctor_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bed_id">Assign Bed</Label>
                  <Select value={formData.bed_id} onValueChange={(v) => setFormData({ ...formData, bed_id: v })}>
                    <SelectTrigger><SelectValue placeholder={formData.bed_id ? "Bed Selected" : "Select Bed (Optional)"} /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {isEditing && formData.bed_id && !availableBeds.find(b => b.id === formData.bed_id) && selectedAdmission?.bed_number && (
                        <SelectItem value={formData.bed_id}>
                          {selectedAdmission.ward_name} - {selectedAdmission.bed_number} (Current)
                        </SelectItem>
                      )}

                      {availableBeds.length === 0 && (!isEditing || !formData.bed_id) ? (
                        <SelectItem value="none" disabled>No beds available</SelectItem>
                      ) : (
                        availableBeds.map((b) => (
                          <SelectItem key={b.id} value={b.id}>{b.ward_name} - {b.bed_number} ({b.ward_type})</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admission_date">Admission Date</Label>
                  <Input
                    id="admission_date"
                    type="date"
                    value={formData.admission_date}
                    onChange={(e) => setFormData({ ...formData, admission_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admission_reason">Reason for Admission</Label>
                <Textarea
                  id="admission_reason"
                  value={formData.admission_reason}
                  onChange={(e) => setFormData({ ...formData, admission_reason: e.target.value })}
                  placeholder="Reason for admission"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <Textarea
                  id="diagnosis"
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  placeholder="Primary diagnosis"
                  rows={2}
                />
              </div>

              {isEditing && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Medical Vitals */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Medical Vitals (On Admission)</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input placeholder="e.g. 175" value={formData.height} onChange={(e) => setFormData({ ...formData, height: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input placeholder="e.g. 70" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Blood Pressure</Label>
                  <Input placeholder="e.g. 120/80" value={formData.bp} onChange={(e) => setFormData({ ...formData, bp: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Pulse (bpm)</Label>
                  <Input placeholder="e.g. 72" value={formData.pulse} onChange={(e) => setFormData({ ...formData, pulse: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Temp (°C)</Label>
                  <Input placeholder="e.g. 36.6" value={formData.temperature} onChange={(e) => setFormData({ ...formData, temperature: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>SPO2 (%)</Label>
                  <Input placeholder="e.g. 98" value={formData.spo2} onChange={(e) => setFormData({ ...formData, spo2: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Emergency Contact</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input placeholder="Contact Name" value={formData.emergency_contact_name} onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Relation</Label>
                  <Input placeholder="e.g. Spouse, Parent" value={formData.emergency_contact_relation} onChange={(e) => setFormData({ ...formData, emergency_contact_relation: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Phone Number</Label>
                  <Input placeholder="Contact Phone" value={formData.emergency_contact_phone} onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })} />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Admit"} Patient
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete Admission"
        description={`Are you sure you want to delete the admission for ${selectedAdmission?.patient_name}?`}
        loading={submitting}
      />

      {/* Discharge Dialog */}
      <Dialog open={dischargeDialogOpen} onOpenChange={setDischargeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discharge Patient</DialogTitle>
            <DialogDescription>
              Process discharge for {selectedAdmission?.patient_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="discharge_type">Discharge Type</Label>
              <Select
                value={dischargeData.discharge_type}
                onValueChange={(v) => setDischargeData({ ...dischargeData, discharge_type: v })}
              >
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Against Medical Advice">Against Medical Advice</SelectItem>
                  <SelectItem value="Transfer">Transfer</SelectItem>
                  <SelectItem value="Death">Death</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="discharge_summary">Discharge Summary / Notes</Label>
              <Textarea
                id="discharge_summary"
                value={dischargeData.discharge_summary}
                onChange={(e) => setDischargeData({ ...dischargeData, discharge_summary: e.target.value })}
                placeholder="Enter discharge summary, follow-up instructions..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDischargeDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDischargeSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirm Discharge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default IPD;
