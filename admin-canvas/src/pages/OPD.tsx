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
import { Plus, Search, Loader2, Users, Clock, CheckCircle, MoreVertical, Eye, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { opdService } from "@/services/admissionService";
import { patientService } from "@/services/patientService";
import { doctorService } from "@/services/doctorService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const statusStyles: Record<string, string> = {
  Waiting: "bg-warning/10 text-warning border-warning/20",
  "In Consultation": "bg-info/10 text-info border-info/20",
  Completed: "bg-success/10 text-success border-success/20",
};

const statuses = ["Waiting", "In Consultation", "Completed"];

const OPD = () => {
  const [visits, setVisits] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    visit_date: new Date().toISOString().split("T")[0],
    visit_time: new Date().toTimeString().slice(0, 5),
    chief_complaint: "",
    status: "Waiting",
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await opdService.getAll({ limit: 100 });
      setVisits(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load OPD visits",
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
      visit_date: new Date().toISOString().split("T")[0],
      visit_time: new Date().toTimeString().slice(0, 5),
      chief_complaint: "",
      status: "Waiting",
    });
    setSelectedVisit(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (v: any) => {
    setSelectedVisit(v);
    setIsEditing(true);
    setFormData({
      patient_id: v.patient_id || "",
      doctor_id: v.doctor_id || "",
      visit_date: v.visit_date?.split("T")[0] || new Date().toISOString().split("T")[0],
      visit_time: v.visit_time || "",
      chief_complaint: v.chief_complaint || "",
      status: v.status || "Waiting",
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (v: any) => {
    setSelectedVisit(v);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.doctor_id) {
      toast({ title: "Error", description: "Please select patient and doctor", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);

      if (isEditing && selectedVisit) {
        await opdService.update(selectedVisit.id, formData);
        toast({ title: "Success", description: "Visit updated successfully" });
      } else {
        await opdService.create(formData);
        toast({ title: "Success", description: "OPD visit registered successfully" });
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
    if (!selectedVisit) return;

    try {
      setSubmitting(true);
      await opdService.delete(selectedVisit.id);
      toast({ title: "Success", description: "Visit deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedVisit(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete visit",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredVisits = Array.isArray(visits) ? visits.filter(
    (v) =>
      v.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.token_number?.toString().includes(searchTerm)
  ) : [];

  return (
    <AdminLayout title="OPD" subtitle="Outpatient Department - Today's Queue">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Today</p>
                <p className="text-3xl font-bold">{visits.length}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Waiting</p>
                <p className="text-3xl font-bold text-warning">
                  {filteredVisits.filter(v => v.status === 'Waiting').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-3xl font-bold text-success">
                  {filteredVisits.filter(v => v.status === 'Completed').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or token..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="gap-2" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          New Visit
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
                  <TableHead>Token</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVisits.map((visit: any) => (
                  <TableRow key={visit.id} className="group">
                    <TableCell className="font-bold text-lg">{visit.token_number || '-'}</TableCell>
                    <TableCell className="font-medium">{visit.patient_name || 'Unknown'}</TableCell>
                    <TableCell>{visit.doctor_name || 'Unassigned'}</TableCell>
                    <TableCell>{visit.department_name || 'General'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[visit.status] || ''}>
                        {visit.status}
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
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(visit)}>
                            <Edit className="w-4 h-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(visit)}>
                            <Trash2 className="w-4 h-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredVisits.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No OPD visits today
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
            <DialogTitle>{isEditing ? "Update OPD Visit" : "Register New OPD Visit"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update visit status or details" : "Register a new outpatient visit"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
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
              <Label htmlFor="doctor_id">Doctor *</Label>
              <Select value={formData.doctor_id} onValueChange={(v) => setFormData({ ...formData, doctor_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {doctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_date">Visit Date</Label>
                <Input
                  id="visit_date"
                  type="date"
                  value={formData.visit_date}
                  onChange={(e) => setFormData({ ...formData, visit_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_time">Visit Time</Label>
                <Input
                  id="visit_time"
                  type="time"
                  value={formData.visit_time}
                  onChange={(e) => setFormData({ ...formData, visit_time: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="chief_complaint">Chief Complaint</Label>
              <Textarea
                id="chief_complaint"
                value={formData.chief_complaint}
                onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                placeholder="Reason for visit"
                rows={3}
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

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Register"} Visit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete OPD Visit"
        description={`Are you sure you want to delete this visit for ${selectedVisit?.patient_name}?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default OPD;
