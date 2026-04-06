import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Plus, Search, Loader2, Scissors, Calendar, MoreVertical, Eye, Edit, Trash2,
  ClipboardCheck, Clock, Layers, FileText
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { surgeryService } from "@/services/facilityService";
import { patientService } from "@/services/patientService";
import { doctorService } from "@/services/doctorService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const statusStyles: Record<string, string> = {
  Scheduled: "bg-info/10 text-info border-info/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  Completed: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-muted text-muted-foreground border-border",
  Postponed: "bg-destructive/10 text-destructive border-destructive/20",
};

const statuses = ["Scheduled", "In Progress", "Completed", "Cancelled", "Postponed"];
const surgeryTypes = ["General", "Orthopedic", "Cardiac", "Neurological", "Gynecological", "Urological", "Ophthalmic", "ENT", "Plastic", "Emergency"];

const Surgery = () => {
  const [surgeries, setSurgeries] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSurgery, setSelectedSurgery] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_id: "",
    surgeon_id: "",
    surgery_type: "",
    scheduled_date: new Date().toISOString().split("T")[0],
    scheduled_time: "09:00",
    estimated_duration: "60",
    pre_op_diagnosis: "",
    status: "Scheduled",
    notes: "",
    // Advanced Fields
    who_checklist: { sign_in: false, time_out: false, sign_out: false },
    anesthesia_start_time: "",
    incision_time: "",
    closure_time: "",
    anesthesia_end_time: "",
    aldrete_score: "",
    implants_used: "", // Comma separated string for simplicity in UI, converted to array
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [surgeriesRes, roomsRes] = await Promise.all([
        surgeryService.getAll({ limit: 100 }),
        surgeryService.getOperatingRooms().catch(() => []),
      ]);
      setSurgeries(surgeriesRes.data || []);
      setRooms(roomsRes || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load surgery data",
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
      setPatientsList(patientsRes.data || []);
      setDoctors(doctorsRes.data || []);
    } catch (error) {
      console.error("Failed to load lookups:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      surgeon_id: "",
      surgery_type: "",
      scheduled_date: new Date().toISOString().split("T")[0],
      scheduled_time: "09:00",
      estimated_duration: "60",
      pre_op_diagnosis: "",
      status: "Scheduled",
      notes: "",
      who_checklist: { sign_in: false, time_out: false, sign_out: false },
      anesthesia_start_time: "",
      incision_time: "",
      closure_time: "",
      anesthesia_end_time: "",
      aldrete_score: "",
      implants_used: "",
    });
    setSelectedSurgery(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (s: any) => {
    setSelectedSurgery(s);
    setIsEditing(true);
    setFormData({
      patient_id: s.patient_id || "",
      surgeon_id: s.surgeon_id || "",
      surgery_type: s.surgery_type || "",
      scheduled_date: s.scheduled_date?.split("T")[0] || new Date().toISOString().split("T")[0],
      scheduled_time: s.scheduled_time || "09:00",
      estimated_duration: s.estimated_duration?.toString() || "60",
      pre_op_diagnosis: s.pre_op_diagnosis || "",
      status: s.status || "Scheduled",
      notes: s.notes || "",
      who_checklist: s.who_checklist_completed || { sign_in: false, time_out: false, sign_out: false },
      anesthesia_start_time: s.anesthesia_start_time || "",
      incision_time: s.incision_time || "",
      closure_time: s.closure_time || "",
      anesthesia_end_time: s.anesthesia_end_time || "",
      aldrete_score: s.aldrete_score?.toString() || "",
      implants_used: Array.isArray(s.implants_used) ? s.implants_used.join(", ") : (s.implants_used || ""),
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (s: any) => {
    setSelectedSurgery(s);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.surgeon_id || !formData.surgery_type) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        estimated_duration: parseInt(formData.estimated_duration),
        aldrete_score: formData.aldrete_score ? parseInt(formData.aldrete_score) : null,
        implants_used: formData.implants_used.split(",").map(i => i.trim()).filter(i => i),
        who_checklist_completed: formData.who_checklist,
      };

      if (isEditing && selectedSurgery) {
        await surgeryService.update(selectedSurgery.id, payload);
        toast({ title: "Success", description: "Surgery updated successfully" });
      } else {
        await surgeryService.create(payload);
        toast({ title: "Success", description: "Surgery scheduled successfully" });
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
    if (!selectedSurgery) return;

    try {
      setSubmitting(true);
      await surgeryService.delete(selectedSurgery.id);
      toast({ title: "Success", description: "Surgery cancelled successfully" });
      setDeleteDialogOpen(false);
      setSelectedSurgery(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete surgery",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSurgeries = surgeries.filter(
    (s) =>
      s.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.surgery_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    return `${h > 12 ? h - 12 : h}:${minutes} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  return (
    <AdminLayout title="Surgery Department" subtitle="Manage surgery schedules and operating rooms">
      {/* Operating Room Status */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {rooms.map((room: any) => (
          <Card key={room.id} className={room.status === 'In Use' ? 'border-warning' : 'border-success'}>
            <CardContent className="pt-4 text-center">
              <Scissors className={`w-8 h-8 mx-auto mb-2 ${room.status === 'In Use' ? 'text-warning' : 'text-success'}`} />
              <p className="font-medium">{room.room_number}</p>
              <Badge variant={room.status === 'Available' ? 'default' : 'secondary'}>
                {room.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
        {rooms.length === 0 && !loading && (
          <Card className="col-span-5">
            <CardContent className="pt-4 text-center text-muted-foreground">
              No operating rooms data available
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search surgeries..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="gap-2" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          Schedule Surgery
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
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Surgeon</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSurgeries.map((surgery) => (
                  <TableRow key={surgery.id} className="group hover:bg-muted/20">
                    <TableCell className="font-mono text-xs text-muted-foreground">{surgery.surgery_id}</TableCell>
                    <TableCell className="font-medium">{surgery.patient_name || 'Unknown'}</TableCell>
                    <TableCell>{surgery.surgery_type}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[surgery.status] || ''}>
                        {surgery.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{surgery.surgeon_name || 'TBD'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {formatDate(surgery.scheduled_date)} {formatTime(surgery.scheduled_time)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{surgery.operating_room || 'TBD'}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem className="gap-2 cursor-pointer">
                            <Eye className="w-4 h-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => handleOpenEdit(surgery)}>
                            <Edit className="w-4 h-4" /> Edit / Update
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive cursor-pointer" onClick={() => handleOpenDelete(surgery)}>
                            <Trash2 className="w-4 h-4" /> Cancel Schedule
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredSurgeries.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Scissors className="w-10 h-10 opacity-20" />
                        <p>No surgeries found.</p>
                      </div>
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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle><Scissors className="w-5 h-5 inline-block mr-2" />
              {isEditing ? "Update Surgery" : "Schedule New Surgery"}
            </DialogTitle>
            <DialogDescription>
              {isEditing ? "Update surgery details, checklist, and recovery status" : "Schedule a new surgical procedure"}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="schedule" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="schedule">Schedule Info</TabsTrigger>
              <TabsTrigger value="safety">Safety Checklist</TabsTrigger>
              <TabsTrigger value="process">Intra-Op & Recovery</TabsTrigger>
            </TabsList>

            <TabsContent value="schedule" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patient_id">Patient *</Label>
                  <Select value={formData.patient_id} onValueChange={(v) => setFormData({ ...formData, patient_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {patientsList.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name} ({p.patient_id})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="surgeon_id">Lead Surgeon *</Label>
                  <Select value={formData.surgeon_id} onValueChange={(v) => setFormData({ ...formData, surgeon_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select surgeon" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="surgery_type">Procedure Type *</Label>
                  <Select value={formData.surgery_type} onValueChange={(v) => setFormData({ ...formData, surgery_type: v })}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {surgeryTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="scheduled_date">Date</Label>
                    <Input
                      id="scheduled_date"
                      type="date"
                      value={formData.scheduled_date}
                      onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scheduled_time">Time</Label>
                    <Input
                      id="scheduled_time"
                      type="time"
                      value={formData.scheduled_time}
                      onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimated_duration">Est. Duration (min)</Label>
                  <Input
                    id="estimated_duration"
                    type="number"
                    value={formData.estimated_duration}
                    onChange={(e) => setFormData({ ...formData, estimated_duration: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="pre_op_diagnosis">Pre-Op Diagnosis</Label>
                  <Textarea
                    id="pre_op_diagnosis"
                    value={formData.pre_op_diagnosis}
                    onChange={(e) => setFormData({ ...formData, pre_op_diagnosis: e.target.value })}
                    placeholder="Pre-operative diagnosis..."
                    rows={2}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="safety" className="space-y-6">
              <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2"><ClipboardCheck className="w-4 h-4" /> WHO Surgical Safety Checklist</CardTitle>
                  <CardDescription>Confirm safety checks at each stage.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start space-x-3 p-3 bg-white rounded-md border">
                    <Checkbox
                      id="sign_in"
                      checked={formData.who_checklist?.sign_in}
                      onCheckedChange={(c) => setFormData({ ...formData, who_checklist: { ...formData.who_checklist, sign_in: c as boolean } })}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="sign_in" className="text-sm font-semibold cursor-pointer">Sign In (Before Induction)</Label>
                      <p className="text-xs text-muted-foreground">Patient identity, site, procedure confirmed. Consent verified.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 bg-white rounded-md border">
                    <Checkbox
                      id="time_out"
                      checked={formData.who_checklist?.time_out}
                      onCheckedChange={(c) => setFormData({ ...formData, who_checklist: { ...formData.who_checklist, time_out: c as boolean } })}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="time_out" className="text-sm font-semibold cursor-pointer">Time Out (Before Incision)</Label>
                      <p className="text-xs text-muted-foreground">Team introduced. Critical steps reviewed. Antibiotics prophylaxis confirmed.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 bg-white rounded-md border">
                    <Checkbox
                      id="sign_out"
                      checked={formData.who_checklist?.sign_out}
                      onCheckedChange={(c) => setFormData({ ...formData, who_checklist: { ...formData.who_checklist, sign_out: c as boolean } })}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="sign_out" className="text-sm font-semibold cursor-pointer">Sign Out (Before Leaving OR)</Label>
                      <p className="text-xs text-muted-foreground">Instrument/sponge counts correct. Specimens labeled. Key recovery concerns reviewed.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="process" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2 space-y-4">
                  <Label className="flex items-center gap-2 font-semibold"><Clock className="w-4 h-4" /> Procedure Timings</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Anesthesia Start</Label>
                      <Input type="time" value={formData.anesthesia_start_time} onChange={(e) => setFormData({ ...formData, anesthesia_start_time: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Incision</Label>
                      <Input type="time" value={formData.incision_time} onChange={(e) => setFormData({ ...formData, incision_time: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Closure</Label>
                      <Input type="time" value={formData.closure_time} onChange={(e) => setFormData({ ...formData, closure_time: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Anesthesia End</Label>
                      <Input type="time" value={formData.anesthesia_end_time} onChange={(e) => setFormData({ ...formData, anesthesia_end_time: e.target.value })} />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="implants">Implants/Prosthetics Used</Label>
                  <Textarea
                    id="implants"
                    value={formData.implants_used}
                    onChange={(e) => setFormData({ ...formData, implants_used: e.target.value })}
                    placeholder="E.g., Mesh (10x15cm), Screws (3.5mm)... (comma separated)"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aldrete">Aldrete Recovery Score (0-10)</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="aldrete"
                      type="number"
                      max={10}
                      min={0}
                      value={formData.aldrete_score}
                      onChange={(e) => setFormData({ ...formData, aldrete_score: e.target.value })}
                      placeholder="Total Score"
                      className="w-32"
                    />
                    <p className="text-xs text-muted-foreground">
                      &ge; 9 required for discharge from PACU.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Schedule"} Surgery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Cancel Surgery"
        description={`Are you sure you want to cancel the surgery for ${selectedSurgery?.patient_name}?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default Surgery;
