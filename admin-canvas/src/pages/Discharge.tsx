import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Search, Loader2, LogOut, CheckCircle, Eye, FileText, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ipdService } from "@/services/admissionService";
import { Separator } from "@/components/ui/separator";

const Discharge = () => {
  const [discharges, setDischarges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  // Details Dialog State
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedDischarge, setSelectedDischarge] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await ipdService.getAll({ limit: 100 });
      // Filter to show discharged patients
      const discharged = (response.data || []).filter((a: any) => a.status === 'Discharged');
      setDischarges(discharged);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load discharges",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (d: any) => {
    setSelectedDischarge(d);
    setDetailsOpen(true);
  };

  const filteredDischarges = discharges.filter(
    (d) =>
      d.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.admission_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.admission_number?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <AdminLayout title="Discharge" subtitle="Patient discharge management">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Discharged</p>
                <p className="text-3xl font-bold">{discharges.length}</p>
              </div>
              <LogOut className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed Today</p>
                <p className="text-3xl font-bold text-success">
                  {discharges.filter(d => {
                    if (!d.actual_discharge_date) return false;
                    const today = new Date().toDateString();
                    return new Date(d.actual_discharge_date).toDateString() === today;
                  }).length}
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
            placeholder="Search discharges..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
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
                  <TableHead>Admission ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Admitted</TableHead>
                  <TableHead>Discharged</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDischarges.map((discharge) => (
                  <TableRow key={discharge.id}>
                    <TableCell className="font-mono text-sm">{discharge.admission_id || discharge.admission_number}</TableCell>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{discharge.patient_name || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{discharge.patient_code}</span>
                      </div>
                    </TableCell>
                    <TableCell>{discharge.doctor_name || 'Unassigned'}</TableCell>
                    <TableCell>{formatDate(discharge.admission_date)}</TableCell>
                    <TableCell>{formatDate(discharge.actual_discharge_date || discharge.discharge_date)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-muted text-muted-foreground">
                        {discharge.discharge_type || 'Normal'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleViewDetails(discharge)}>
                        <Eye className="w-4 h-4 mr-1" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredDischarges.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No discharge records found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Discharge Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Discharge Summary</DialogTitle>
            <DialogDescription>
              Detailed view of discharge record
            </DialogDescription>
          </DialogHeader>

          {selectedDischarge && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex justify-between items-start bg-muted/30 p-4 rounded-lg">
                <div>
                  <h3 className="font-bold text-lg">{selectedDischarge.patient_name}</h3>
                  <p className="text-sm text-muted-foreground">ID: {selectedDischarge.patient_code}</p>
                  <p className="text-sm text-muted-foreground">Phone: {selectedDischarge.patient_phone || 'N/A'}</p>
                </div>
                <div className="text-right">
                  <Badge variant={selectedDischarge.status === 'Discharged' ? 'secondary' : 'default'} className="mb-1">
                    {selectedDischarge.status}
                  </Badge>
                  <p className="text-sm font-mono">{selectedDischarge.admission_id}</p>
                </div>
              </div>

              {/* Admission Info */}
              <div className="grid grid-cols-2 gap-4 border p-4 rounded-md">
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase">Admission Date</Label>
                  <p className="font-medium">{formatDate(selectedDischarge.admission_date)}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase">Discharge Date</Label>
                  <p className="font-medium">{formatDateTime(selectedDischarge.actual_discharge_date)}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase">Attending Doctor</Label>
                  <p className="font-medium">{selectedDischarge.doctor_name || 'Unassigned'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase">Department/Ward</Label>
                  <p className="font-medium">{selectedDischarge.ward_name || 'N/A'} - {selectedDischarge.bed_number || 'N/A'}</p>
                </div>
              </div>

              <Separator />

              {/* Clinical Info */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4" /> Diagnosis
                  </h4>
                  <div className="bg-muted/20 p-3 rounded-md text-sm">
                    {selectedDischarge.admitting_diagnosis || selectedDischarge.diagnosis || 'No diagnosis recorded'}
                  </div>
                </div>

                {selectedDischarge.treatment_plan && (
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4" /> Treatment Plan
                    </h4>
                    <div className="bg-muted/20 p-3 rounded-md text-sm">
                      {selectedDischarge.treatment_plan}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-2">
                    <LogOut className="w-4 h-4" /> Discharge Summary
                  </h4>
                  <div className="bg-muted/20 p-3 rounded-md text-sm whitespace-pre-wrap">
                    <p className="font-semibold mb-1">Type: {selectedDischarge.discharge_type}</p>
                    {selectedDischarge.discharge_summary || 'No summary notes available.'}
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => window.print()}>
              <FileText className="w-4 h-4 mr-2" /> Print Summary
            </Button>
            <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Discharge;
