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
import { Plus, Search, Filter, MoreVertical, Eye, Edit, Trash2, Loader2, TestTube, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { labTestService } from "@/services/diagnosticService";
import { patientService } from "@/services/patientService";
import { doctorService } from "@/services/doctorService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const statusStyles: Record<string, string> = {
  Ordered: "bg-info/10 text-info border-info/20",
  "Sample Collected": "bg-warning/10 text-warning border-warning/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  Completed: "bg-success/10 text-success border-success/20",
  Verified: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-muted text-muted-foreground border-border",
};

const statuses = ["Ordered", "Sample Collected", "In Progress", "Completed", "Verified", "Cancelled"];
const priorities = ["Normal", "Urgent", "STAT"];

const LabTests = () => {
  const [tests, setTests] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    test_type: "",
    priority: "Normal",
    clinical_notes: "",
    status: "Ordered",
    result: "",
    result_notes: "",
    specimen_info: "",
    reference_ranges: "",
    units: "",
    critical_flag: false,
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [testsRes, catalogRes] = await Promise.all([
        labTestService.getAll({ limit: 100 }),
        labTestService.getCatalog().catch(() => []),
      ]);
      setTests(testsRes.data || []);
      setCatalog(catalogRes || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load lab tests",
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
      test_type: "",
      priority: "Normal",
      clinical_notes: "",
      status: "Ordered",
      result: "",
      result_notes: "",
      specimen_info: "",
      reference_ranges: "",
      units: "",
      critical_flag: false,
    });
    setSelectedTest(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (t: any) => {
    setSelectedTest(t);
    setIsEditing(true);
    setFormData({
      patient_id: t.patient_id || "",
      doctor_id: t.doctor_id || "",
      test_type: t.test_type || "",
      priority: t.priority || "Normal",
      clinical_notes: t.clinical_notes || "",
      status: t.status || "Ordered",
      result: t.result || "",
      result_notes: t.result_notes || "",
      specimen_info: t.specimen_info || "",
      reference_ranges: t.reference_ranges || "",
      units: t.units || "",
      critical_flag: t.critical_flag || false,
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (t: any) => {
    setSelectedTest(t);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.doctor_id || !formData.test_type) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);

      if (isEditing && selectedTest) {
        await labTestService.update(selectedTest.id, formData);
        toast({ title: "Success", description: "Lab test updated successfully" });
      } else {
        await labTestService.create(formData);
        toast({ title: "Success", description: "Lab test ordered successfully" });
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
    if (!selectedTest) return;

    try {
      setSubmitting(true);
      await labTestService.delete(selectedTest.id);
      toast({ title: "Success", description: "Lab test cancelled successfully" });
      setDeleteDialogOpen(false);
      setSelectedTest(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete test",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTests = tests.filter(
    (test) =>
      test.test_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.test_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <AdminLayout title="Lab Tests" subtitle="Manage laboratory test orders and results">
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search lab tests..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        <Button className="gap-2" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          Order Test
        </Button>
      </div>

      {/* Test Catalog Summary */}
      {catalog.length > 0 && (
        <Card className="mb-6">
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground mb-2">Available Tests ({catalog.length})</p>
            <div className="flex flex-wrap gap-2">
              {catalog.slice(0, 8).map((test: any) => (
                <Badge key={test.id} variant="secondary">
                  {test.test_code}: {test.test_name?.split('(')[0]} - ETB {test.price}
                </Badge>
              ))}
              {catalog.length > 8 && (
                <Badge variant="outline">+{catalog.length - 8} more</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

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
                  <TableHead>Test Code</TableHead>
                  <TableHead>Test Name</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Ordered Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTests.map((test) => (
                  <TableRow key={test.id} className="group">
                    <TableCell className="font-mono text-sm">{test.test_code}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TestTube className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{test.test_name?.split('(')[0] || test.test_type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{test.patient_name || 'Unknown'}</TableCell>
                    <TableCell>{formatDate(test.ordered_date || test.created_at)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[test.status] || ''}>
                        {test.status}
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
                            <Eye className="w-4 h-4" /> View Results
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(test)}>
                            <Edit className="w-4 h-4" /> Enter Results
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <CheckCircle className="w-4 h-4" /> Verify
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(test)}>
                            <Trash2 className="w-4 h-4" /> Cancel
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredTests.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No lab tests found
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
            <DialogTitle>{isEditing ? "Update Lab Test" : "Order New Lab Test"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update test status and enter results" : "Order a new laboratory test"}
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
                  <Label htmlFor="doctor_id">Ordering Doctor *</Label>
                  <Select value={formData.doctor_id} onValueChange={(v) => setFormData({ ...formData, doctor_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>Dr. {d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="test_type">Test Type *</Label>
                  <Select value={formData.test_type} onValueChange={(v) => setFormData({ ...formData, test_type: v })}>
                    <SelectTrigger><SelectValue placeholder="Select test" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {catalog.length > 0 ? catalog.map((t: any) => (
                        <SelectItem key={t.id} value={t.test_code}>{t.test_name} - ETB {t.price}</SelectItem>
                      )) : (
                        <>
                          <SelectItem value="CBC">Complete Blood Count (CBC)</SelectItem>
                          <SelectItem value="BMP">Basic Metabolic Panel</SelectItem>
                          <SelectItem value="UA">Urinalysis</SelectItem>
                          <SelectItem value="LFT">Liver Function Tests</SelectItem>
                          <SelectItem value="TSH">Thyroid Panel</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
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
                  <Label htmlFor="clinical_notes">Clinical Notes</Label>
                  <Textarea
                    id="clinical_notes"
                    value={formData.clinical_notes}
                    onChange={(e) => setFormData({ ...formData, clinical_notes: e.target.value })}
                    placeholder="Relevant clinical information"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specimen_info">Specimen Info</Label>
                  <Input
                    id="specimen_info"
                    value={formData.specimen_info}
                    onChange={(e) => setFormData({ ...formData, specimen_info: e.target.value })}
                    placeholder="e.g., Sodium Citrate, 5ml"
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
                <div className="space-y-2">
                  <Label htmlFor="result">Result Value</Label>
                  <Input
                    id="result"
                    value={formData.result}
                    onChange={(e) => setFormData({ ...formData, result: e.target.value })}
                    placeholder="Enter test result"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="result_notes">Result Notes</Label>
                  <Textarea
                    id="result_notes"
                    value={formData.result_notes}
                    onChange={(e) => setFormData({ ...formData, result_notes: e.target.value })}
                    placeholder="Interpretation or comments"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="units">Units</Label>
                    <Input
                      id="units"
                      value={formData.units}
                      onChange={(e) => setFormData({ ...formData, units: e.target.value })}
                      placeholder="e.g., mg/dL"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reference_ranges">Ref. Range</Label>
                    <Input
                      id="reference_ranges"
                      value={formData.reference_ranges}
                      onChange={(e) => setFormData({ ...formData, reference_ranges: e.target.value })}
                      placeholder="e.g., 70-110"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-md">
                  <input
                    type="checkbox"
                    id="critical_flag"
                    checked={formData.critical_flag}
                    onChange={(e) => setFormData({ ...formData, critical_flag: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label htmlFor="critical_flag" className="font-medium text-destructive">Critical Result Flag</Label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specimen_info_edit">Specimen Info</Label>
                  <Input
                    id="specimen_info_edit"
                    value={formData.specimen_info}
                    onChange={(e) => setFormData({ ...formData, specimen_info: e.target.value })}
                    placeholder="Specimen details"
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Save Results" : "Order Test"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Cancel Lab Test"
        description={`Are you sure you want to cancel the ${selectedTest?.test_name || selectedTest?.test_type} test for ${selectedTest?.patient_name}?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default LabTests;
