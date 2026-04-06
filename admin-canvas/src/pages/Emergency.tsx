import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Plus, Search, MoreVertical, Eye, Edit, Trash2, Loader2,
  AlertTriangle, Users, Ambulance as AmbulanceIcon, Activity,
  Stethoscope, Clock, CheckCircle2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { emergencyService } from "@/services/emergencyService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const triageStyles: Record<string, string> = {
  Resuscitation: "bg-black text-white border-black hover:bg-black/90",
  Critical: "bg-red-500 text-white border-red-500 hover:bg-red-600",
  Urgent: "bg-orange-500 text-white border-orange-500 hover:bg-orange-600",
  "Less Urgent": "bg-yellow-500 text-white border-yellow-500 hover:bg-yellow-600", // Adjusted for better visibility
  "Non-Urgent": "bg-green-500 text-white border-green-500 hover:bg-green-600",
};

const statusStyles: Record<string, string> = {
  Waiting: "bg-slate-100 text-slate-800 border-slate-200",
  "Under Treatment": "bg-blue-50 text-blue-700 border-blue-200",
  Stabilized: "bg-teal-50 text-teal-700 border-teal-200",
  Discharged: "bg-green-50 text-green-700 border-green-200",
  Transferred: "bg-purple-50 text-purple-700 border-purple-200",
  Deceased: "bg-red-50 text-red-700 border-red-200",
};

const triageLevels = ["Resuscitation", "Critical", "Urgent", "Less Urgent", "Non-Urgent"];
const triageColors = ["Black", "Red", "Orange", "Yellow", "Green"];
const triageScores = [1, 2, 3, 4, 5];
const statuses = ["Waiting", "Under Treatment", "Stabilized", "Discharged", "Transferred", "Deceased"];
const genders = ["Male", "Female"];
const dispositions = ["Admit", "Discharge", "Transfer", "Death", "LAMA"];

const PrimarySurveyForm = ({ data, onChange }: { data: any, onChange: (d: any) => void }) => {
  const updateSurvey = (field: string, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-4 border rounded-md p-4 bg-muted/30">
      <h4 className="font-semibold flex items-center gap-2"><Activity className="w-4 h-4" /> Primary Survey (ABCDE)</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Airway</Label>
          <Select value={data?.airway} onValueChange={(v) => updateSurvey('airway', v)}>
            <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Patent">Patent</SelectItem>
              <SelectItem value="Obstructed">Obstructed</SelectItem>
              <SelectItem value="At Risk">At Risk</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Breathing</Label>
          <Select value={data?.breathing} onValueChange={(v) => updateSurvey('breathing', v)}>
            <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Spontaneous">Spontaneous</SelectItem>
              <SelectItem value="Labored">Labored</SelectItem>
              <SelectItem value="Apneic">Apneic</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Circulation</Label>
          <Select value={data?.circulation} onValueChange={(v) => updateSurvey('circulation', v)}>
            <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Stable">Stable</SelectItem>
              <SelectItem value="Unstable">Unstable</SelectItem>
              <SelectItem value="Shock">Shock</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Disability (GCS)</Label>
          <Input
            value={data?.disability || ''}
            onChange={(e) => updateSurvey('disability', e.target.value)}
            placeholder="E.g., GCS 15/15"
          />
        </div>
        <div className="col-span-2 space-y-2">
          <Label>Exposure/Notes</Label>
          <Textarea
            value={data?.exposure || ''}
            onChange={(e) => updateSurvey('exposure', e.target.value)}
            placeholder="Additional findings..."
            rows={2}
          />
        </div>
      </div>
    </div>
  );
};

const Emergency = () => {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_name: "",
    age: "",
    gender: "",
    chief_complaint: "",
    triage_level: "Urgent",
    triage_color: "Orange",
    triage_score: "3", // Default score for Urgent
    status: "Waiting",
    bed_number: "",
    notes: "",
    // Advanced Fields
    primary_survey: { airway: '', breathing: '', circulation: '', disability: '', exposure: '' },
    vitals: { bp: '', heart_rate: '', temp: '', spo2: '', resp_rate: '' },
    procedures_performed: [], // Simple list of strings for now
    disposition_type: '',
    disposition_notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await emergencyService.getAll({ limit: 100 });
      setCases(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load emergency cases",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_name: "",
      age: "",
      gender: "",
      chief_complaint: "",
      triage_level: "Urgent",
      triage_color: "Orange",
      triage_score: "3",
      status: "Waiting",
      bed_number: "",
      notes: "",
      primary_survey: { airway: '', breathing: '', circulation: '', disability: '', exposure: '' },
      vitals: { bp: '', heart_rate: '', temp: '', spo2: '', resp_rate: '' },
      procedures_performed: [],
      disposition_type: '',
      disposition_notes: '',
    });
    setSelectedCase(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (c: any) => {
    setSelectedCase(c);
    setIsEditing(true);
    setFormData({
      patient_name: c.patient_name || "",
      age: c.age?.toString() || "",
      gender: c.gender || "",
      chief_complaint: c.chief_complaint || "",
      triage_level: c.triage_level || "Urgent",
      triage_color: c.triage_color || "Orange",
      triage_score: c.triage_score?.toString() || "3",
      status: c.status || "Waiting",
      bed_number: c.bed_number || "",
      notes: c.notes || "",
      primary_survey: c.primary_survey || { airway: '', breathing: '', circulation: '', disability: '', exposure: '' },
      vitals: c.vitals || { bp: '', heart_rate: '', temp: '', spo2: '', resp_rate: '' },
      procedures_performed: c.procedures_performed || [],
      disposition_type: c.disposition_type || '',
      disposition_notes: c.disposition_notes || '',
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (c: any) => {
    setSelectedCase(c);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_name || !formData.chief_complaint) {
      toast({ title: "Error", description: "Please fill patient name and chief complaint", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : null,
        triage_score: formData.triage_score ? parseInt(formData.triage_score) : null,
      };

      if (isEditing && selectedCase) {
        await emergencyService.update(selectedCase.id, payload);
        toast({ title: "Success", description: "Emergency case updated successfully" });
      } else {
        await emergencyService.create(payload);
        toast({ title: "Success", description: "Emergency case registered successfully" });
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
    if (!selectedCase) return;

    try {
      setSubmitting(true);
      await emergencyService.delete(selectedCase.id);
      toast({ title: "Success", description: "Emergency case deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedCase(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete case",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCases = cases.filter(
    (c) =>
      c.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.case_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.chief_complaint?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getTriageClass = (level: string) => triageStyles[level] || "bg-gray-100 text-gray-800 border-gray-200";

  return (
    <AdminLayout title="Emergency Department (ED)" subtitle="Triage & Acute Care Management">
      {/* Triage Status Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {triageLevels.map((level, index) => {
          const count = cases.filter(c => c.triage_level === level && !["Discharged", "Deceased", "Transferred"].includes(c.status)).length;
          const style = getTriageClass(level);
          return (
            <Card key={level} className={`border-l-4 shadow-sm ${index === 0 ? 'border-l-black' : index === 1 ? 'border-l-red-500' : index === 2 ? 'border-l-orange-500' : index === 3 ? 'border-l-yellow-500' : 'border-l-green-500'}`}>
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-semibold uppercase text-muted-foreground mb-1">Level {index + 1}</span>
                <h3 className="text-lg font-bold leading-none mb-1">{level}</h3>
                <p className="text-3xl font-extrabold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search active cases..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="gap-2 bg-destructive hover:bg-destructive/90 text-white shadow-md" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          Register New Case
        </Button>
      </div>

      <Card className="shadow-md border-muted">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[100px]">Case ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead className="w-[80px]">Score</TableHead>
                  <TableHead>Triage Level</TableHead>
                  <TableHead>Complaint</TableHead>
                  <TableHead>Arrival</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCases.map((c) => (
                  <TableRow key={c.id} className="group hover:bg-muted/20 transition-colors">
                    <TableCell className="font-mono text-xs text-muted-foreground">{c.case_id}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{c.patient_name || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{c.age ? `${c.age} yrs` : 'N/A'} • {c.gender || 'N/A'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">{c.triage_score || '-'}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getTriageClass(c.triage_level)} shadow-sm`}>
                        {c.triage_level}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm">{c.chief_complaint}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatTime(c.arrival_time || c.created_at)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusStyles[c.status] || ''}>
                        {c.status}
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
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem className="gap-2 cursor-pointer">
                            <Eye className="w-4 h-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => handleOpenEdit(c)}>
                            <Edit className="w-4 h-4" /> Triage / Update
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="gap-2 text-destructive cursor-pointer" onClick={() => handleOpenDelete(c)}>
                            <Trash2 className="w-4 h-4" /> Delete Case
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredCases.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Clock className="w-10 h-10 opacity-20" />
                        <p>No active emergency cases found matching your search.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Advanced Triage & Case Management Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              {isEditing ? "Update Emergency Case" : "New Emergency Case"}
            </DialogTitle>
            <DialogDescription>
              Process patient triage, vitals, and initial assessment.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="patient" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="patient">Patient Info</TabsTrigger>
              <TabsTrigger value="triage">Triage & Vitals</TabsTrigger>
              <TabsTrigger value="clinical">Clinical Assessment</TabsTrigger>
            </TabsList>

            {/* Tab 1: Patient Information */}
            <TabsContent value="patient" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patient_name">Patient Name *</Label>
                  <Input
                    id="patient_name"
                    value={formData.patient_name}
                    onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                    placeholder="Full Name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="Yrs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {genders.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="chief_complaint">Chief Complaint *</Label>
                  <Textarea
                    id="chief_complaint"
                    value={formData.chief_complaint}
                    onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                    placeholder="Reason for visit..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Current Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bed_number">Assigned Bed/Bay</Label>
                  <Input
                    id="bed_number"
                    value={formData.bed_number}
                    onChange={(e) => setFormData({ ...formData, bed_number: e.target.value })}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </TabsContent>

            {/* Tab 2: Triage & Vitals */}
            <TabsContent value="triage" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Triage Section */}
                <Card className="border-destructive/20 bg-destructive/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Triage Classification</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Level</Label>
                      <Select value={formData.triage_level} onValueChange={(v) => {
                        // Auto-set color/score based on level for convenience (simple logic)
                        const idx = triageLevels.indexOf(v);
                        setFormData({
                          ...formData,
                          triage_level: v,
                          triage_color: triageColors[idx] || "Orange",
                          triage_score: (idx + 1).toString()
                        });
                      }}>
                        <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
                        <SelectContent>
                          {triageLevels.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label>Color Code</Label>
                        <Input value={formData.triage_color} readOnly className="bg-muted" />
                      </div>
                      <div className="space-y-2">
                        <Label>ESI Score (1-5)</Label>
                        <Input value={formData.triage_score} readOnly className="bg-muted" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Vitals Section */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Vital Signs</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">BP (mmHg)</Label>
                      <Input
                        placeholder="120/80"
                        value={formData.vitals?.bp || ''}
                        onChange={(e) => setFormData({ ...formData, vitals: { ...formData.vitals, bp: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">HR (bpm)</Label>
                      <Input
                        placeholder="80"
                        value={formData.vitals?.heart_rate || ''}
                        onChange={(e) => setFormData({ ...formData, vitals: { ...formData.vitals, heart_rate: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Temp (°C)</Label>
                      <Input
                        placeholder="37.0"
                        value={formData.vitals?.temp || ''}
                        onChange={(e) => setFormData({ ...formData, vitals: { ...formData.vitals, temp: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">SpO2 (%)</Label>
                      <Input
                        placeholder="98"
                        value={formData.vitals?.spo2 || ''}
                        onChange={(e) => setFormData({ ...formData, vitals: { ...formData.vitals, spo2: e.target.value } })}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Tab 3: Clinical & Disposition */}
            <TabsContent value="clinical" className="space-y-4">
              <PrimarySurveyForm
                data={formData.primary_survey}
                onChange={(newSurvey) => setFormData({ ...formData, primary_survey: newSurvey })}
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Disposition Plan</Label>
                  <Select value={formData.disposition_type} onValueChange={(v) => setFormData({ ...formData, disposition_type: v })}>
                    <SelectTrigger><SelectValue placeholder="Select Plan" /></SelectTrigger>
                    <SelectContent>
                      {dispositions.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>General Notes</Label>
                  <Textarea
                    rows={2}
                    placeholder="Clinical notes..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting} className={isEditing ? "bg-amber-600 hover:bg-amber-700" : ""}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update Case" : "Register Patient"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete Emergency Case"
        description={`Are you sure you want to delete the emergency case for ${selectedCase?.patient_name}?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default Emergency;
