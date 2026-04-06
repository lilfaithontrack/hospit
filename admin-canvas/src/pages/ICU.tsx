import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Plus, Search, Loader2, Heart, Activity, AlertTriangle, Bed, MoreVertical,
  Eye, Edit, Trash2, Thermometer, Droplets, LineChart
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { icuService } from "@/services/facilityService";
import { patientService } from "@/services/patientService";
import { doctorService } from "@/services/doctorService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const conditions = ["Critical", "Serious", "Stable", "Improving"];
const statuses = ["Active", "Transferred", "Discharged", "Deceased"];

const ICU = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    admission_date: new Date().toISOString().split("T")[0],
    diagnosis: "",
    condition: "Critical",
    ventilator_support: false,
    status: "Active",
    notes: "",
    // Advanced Fields
    apache_ii_score: "",
    sofa_score: "",
    rass_score: "",
    central_line_days: "0",
    arterial_line_days: "0",
    foley_catheter_days: "0",
    daily_intake: "",
    daily_output: "",
    fluid_balance: "",
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [patientsRes, bedsRes] = await Promise.all([
        icuService.getAll({ limit: 100 }),
        icuService.getBeds().catch(() => []),
      ]);
      setPatients(patientsRes.data || []);
      setBeds(bedsRes || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load ICU data",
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
      doctor_id: "",
      admission_date: new Date().toISOString().split("T")[0],
      diagnosis: "",
      condition: "Critical",
      ventilator_support: false,
      status: "Active",
      notes: "",
      apache_ii_score: "",
      sofa_score: "",
      rass_score: "",
      central_line_days: "0",
      arterial_line_days: "0",
      foley_catheter_days: "0",
      daily_intake: "",
      daily_output: "",
      fluid_balance: "",
    });
    setSelectedPatient(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (p: any) => {
    setSelectedPatient(p);
    setIsEditing(true);
    setFormData({
      patient_id: p.patient_id || "",
      doctor_id: p.doctor_id || "",
      admission_date: p.admission_date?.split("T")[0] || new Date().toISOString().split("T")[0],
      diagnosis: p.diagnosis || "",
      condition: p.condition || "Critical",
      ventilator_support: p.ventilator_support || false,
      status: p.status || "Active",
      notes: p.notes || "",
      apache_ii_score: p.apache_ii_score?.toString() || "",
      sofa_score: p.sofa_score?.toString() || "",
      rass_score: p.rass_score?.toString() || "",
      central_line_days: p.central_line_days?.toString() || "0",
      arterial_line_days: p.arterial_line_days?.toString() || "0",
      foley_catheter_days: p.foley_catheter_days?.toString() || "0",
      daily_intake: p.daily_intake?.toString() || "",
      daily_output: p.daily_output?.toString() || "",
      fluid_balance: p.fluid_balance?.toString() || "",
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (p: any) => {
    setSelectedPatient(p);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.doctor_id) {
      toast({ title: "Error", description: "Please select patient and doctor", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        ...formData,
        apache_ii_score: formData.apache_ii_score ? parseInt(formData.apache_ii_score) : null,
        sofa_score: formData.sofa_score ? parseInt(formData.sofa_score) : null,
        rass_score: formData.rass_score ? parseInt(formData.rass_score) : null,
        central_line_days: parseInt(formData.central_line_days) || 0,
        arterial_line_days: parseInt(formData.arterial_line_days) || 0,
        foley_catheter_days: parseInt(formData.foley_catheter_days) || 0,
        daily_intake: formData.daily_intake ? parseFloat(formData.daily_intake) : null,
        daily_output: formData.daily_output ? parseFloat(formData.daily_output) : null,
        fluid_balance: formData.fluid_balance ? parseFloat(formData.fluid_balance) : null,
      };

      if (isEditing && selectedPatient) {
        await icuService.update(selectedPatient.id, payload);
        toast({ title: "Success", description: "ICU patient updated successfully" });
      } else {
        await icuService.create(payload);
        toast({ title: "Success", description: "Patient admitted to ICU successfully" });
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
    if (!selectedPatient) return;

    try {
      setSubmitting(true);
      await icuService.delete(selectedPatient.id);
      toast({ title: "Success", description: "ICU record deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedPatient(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete record",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.bed_number?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableBeds = beds.filter((b: any) => b.status === 'Available').length;

  return (
    <AdminLayout title="ICU" subtitle="Intensive Care Unit Monitoring">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-destructive/50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">ICU Patients</p>
                <p className="text-3xl font-bold text-destructive">{patients.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-3xl font-bold text-warning">
                  {patients.filter(p => p.condition === 'Critical').length}
                </p>
              </div>
              <Heart className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On Ventilator</p>
                <p className="text-3xl font-bold">
                  {patients.filter(p => p.ventilator_support).length}
                </p>
              </div>
              <Activity className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available Beds</p>
                <p className="text-3xl font-bold text-success">{availableBeds}</p>
              </div>
              <Bed className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search ICU patients..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="gap-2" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          Admit to ICU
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
                  <TableHead className="w-[80px]">Bed</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Scores</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Ventilator</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.map((patient) => (
                  <TableRow key={patient.id} className="group hover:bg-muted/20">
                    <TableCell className="font-bold">{patient.bed_number}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{patient.patient_name || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{patient.patient_code}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">{patient.diagnosis}</TableCell>
                    <TableCell>
                      <div className="flex gap-2 text-xs">
                        {patient.apache_ii_score && <Badge variant="outline" className="text-[10px]">AP II: {patient.apache_ii_score}</Badge>}
                        {patient.sofa_score && <Badge variant="outline" className="text-[10px]">SOFA: {patient.sofa_score}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={patient.condition === 'Critical' ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-warning/10 text-warning border-warning/20'}>
                        {patient.condition}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={patient.ventilator_support ? 'destructive' : 'secondary'}>
                        {patient.ventilator_support ? 'Yes' : 'No'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{patient.status}</Badge>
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
                            <Eye className="w-4 h-4" /> Clinical View
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => handleOpenEdit(patient)}>
                            <Edit className="w-4 h-4" /> Update Status
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="gap-2 text-destructive cursor-pointer" onClick={() => handleOpenDelete(patient)}>
                            <Trash2 className="w-4 h-4" /> Discharge/Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredPatients.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Heart className="w-10 h-10 opacity-20" />
                        <p>No active ICU patients found.</p>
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
            <DialogTitle><Heart className="w-5 h-5 text-destructive inline-block mr-2" />
              {isEditing ? "Update ICU Patient" : "Admit to ICU"}
            </DialogTitle>
            <DialogDescription>
              {isEditing ? "Update patient condition, scores, and status" : "Admit a patient to intensive care unit"}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="admission" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="admission">Admission Info</TabsTrigger>
              <TabsTrigger value="scores">Clinical Scores</TabsTrigger>
              <TabsTrigger value="lines">Lines & Fluids</TabsTrigger>
            </TabsList>

            <TabsContent value="admission" className="space-y-4">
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
                  <Label htmlFor="doctor_id">Attending Physician *</Label>
                  <Select value={formData.doctor_id} onValueChange={(v) => setFormData({ ...formData, doctor_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="diagnosis">Admitting Diagnosis</Label>
                  <Textarea
                    id="diagnosis"
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    placeholder="Primary diagnosis details..."
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 col-span-2">
                  <div className="space-y-2">
                    <Label htmlFor="condition">Condition</Label>
                    <Select value={formData.condition} onValueChange={(v) => setFormData({ ...formData, condition: v })}>
                      <SelectTrigger><SelectValue placeholder="Select condition" /></SelectTrigger>
                      <SelectContent>
                        {conditions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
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
                </div>
                <div className="flex items-center space-x-2 col-span-2 border p-3 rounded-md bg-muted/40">
                  <Switch
                    id="ventilator"
                    checked={formData.ventilator_support}
                    onCheckedChange={(checked) => setFormData({ ...formData, ventilator_support: checked })}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="ventilator" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Ventilator Support Required
                    </Label>
                    <p className="text-sm text-muted-foreground">Select if patient is intubated/ventilated.</p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="scores" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">APACHE II Score</CardTitle></CardHeader>
                  <CardContent className="p-4 pt-2">
                    <Input
                      type="number"
                      placeholder="0-71"
                      value={formData.apache_ii_score}
                      onChange={(e) => setFormData({ ...formData, apache_ii_score: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground mt-2">Acute Physiology and Chronic Health Evaluation</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">SOFA Score</CardTitle></CardHeader>
                  <CardContent className="p-4 pt-2">
                    <Input
                      type="number"
                      placeholder="0-24"
                      value={formData.sofa_score}
                      onChange={(e) => setFormData({ ...formData, sofa_score: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground mt-2">Sequential Organ Failure Assessment</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">RASS Score</CardTitle></CardHeader>
                  <CardContent className="p-4 pt-2">
                    <Select value={formData.rass_score} onValueChange={(v) => setFormData({ ...formData, rass_score: v })}>
                      <SelectTrigger><SelectValue placeholder="Score" /></SelectTrigger>
                      <SelectContent>
                        {["+4", "+3", "+2", "+1", "0", "-1", "-2", "-3", "-4", "-5"].map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-2">Richmond Agitation-Sedation Scale</p>
                  </CardContent>
                </Card>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Clinical Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  placeholder="Daily progress notes..."
                />
              </div>
            </TabsContent>

            <TabsContent value="lines" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <Label className="text-base font-semibold flex items-center gap-2"><Thermometer className="w-4 h-4" /> Invasive Lines (Days)</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs">Central Line</Label>
                      <Input type="number" value={formData.central_line_days} onChange={(e) => setFormData({ ...formData, central_line_days: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Arterial Line</Label>
                      <Input type="number" value={formData.arterial_line_days} onChange={(e) => setFormData({ ...formData, arterial_line_days: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Foley Catheter</Label>
                      <Input type="number" value={formData.foley_catheter_days} onChange={(e) => setFormData({ ...formData, foley_catheter_days: e.target.value })} />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-base font-semibold flex items-center gap-2"><Droplets className="w-4 h-4" /> 24h Fluid Balance (mL)</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs">Total Intake</Label>
                      <Input type="number" placeholder="2500" value={formData.daily_intake} onChange={(e) => setFormData({ ...formData, daily_intake: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Total Output</Label>
                      <Input type="number" placeholder="1800" value={formData.daily_output} onChange={(e) => setFormData({ ...formData, daily_output: e.target.value })} />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <Label className="text-xs">Net Balance</Label>
                      <Input
                        className={parseInt(formData.fluid_balance) > 0 ? "text-green-600 font-bold" : "text-red-500 font-bold"}
                        value={
                          // Auto-calculate if not manually set, or allow manual override? Let's just calculate for UI feedback but bind to state
                          formData.daily_intake && formData.daily_output
                            ? (parseFloat(formData.daily_intake) - parseFloat(formData.daily_output)).toFixed(0)
                            : formData.fluid_balance
                        }
                        readOnly
                        placeholder="+/- Balance"
                      />
                      <p className="text-[10px] text-muted-foreground">Auto-calculated: Intake - Output</p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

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
        title="Remove ICU Patient"
        description={`Are you sure you want to remove ${selectedPatient?.patient_name} from ICU records?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default ICU;
