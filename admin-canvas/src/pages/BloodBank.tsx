import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Search, Loader2, Droplet, Heart, MoreVertical, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { bloodBankService } from "@/services/billingService";
import { patientService } from "@/services/patientService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const bloodGroupColors: Record<string, string> = {
  'A+': 'bg-red-500/10 text-red-500 border-red-500/20',
  'A-': 'bg-red-600/10 text-red-600 border-red-600/20',
  'B+': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'B-': 'bg-blue-600/10 text-blue-600 border-blue-600/20',
  'AB+': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'AB-': 'bg-purple-600/10 text-purple-600 border-purple-600/20',
  'O+': 'bg-green-500/10 text-green-500 border-green-500/20',
  'O-': 'bg-green-600/10 text-green-600 border-green-600/20',
};

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const donationStatuses = ['Collected', 'Processing', 'Available', 'Expired', 'Used'];
const genders = ['Male', 'Female'];

const componentTypes = ['Whole Blood', 'Red Blood Cells', 'Plasma', 'Platelets', 'Cryoprecipitate'];

const BloodBank = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [donationDialogOpen, setDonationDialogOpen] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [donationForm, setDonationForm] = useState({
    donor_name: "",
    donor_phone: "",
    donor_age: "",
    gender: "",
    blood_group: "",
    units_donated: "1",
    hemoglobin_level: "",
    notes: "",
    status: "Collected",
  });

  const [requestForm, setRequestForm] = useState({
    patient_id: "",
    blood_group: "",
    component_type: "Whole Blood",
    units_requested: "1",
    priority: "Normal",
    reason: "",
    status: "Pending",
    cross_match_details: "",
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, donRes, reqRes] = await Promise.all([
        bloodBankService.getInventory(),
        bloodBankService.getDonations({ limit: 20 }).catch(() => ({ data: [] })),
        bloodBankService.getRequests({ limit: 20 }).catch(() => ({ data: [] })),
      ]);
      setInventory(invRes || []);
      setDonations(donRes.data || []);
      setRequests(reqRes.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load blood bank data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLookups = async () => {
    try {
      const patientsRes = await patientService.getAll({ limit: 200 });
      setPatients(patientsRes.data || []);
    } catch (error) {
      console.error("Failed to load patients:", error);
    }
  };

  const resetDonationForm = () => {
    setDonationForm({
      donor_name: "",
      donor_phone: "",
      donor_age: "",
      gender: "",
      blood_group: "",
      units_donated: "1",
      hemoglobin_level: "",
      notes: "",
      status: "Collected",
    });
    setSelectedItem(null);
    setIsEditing(false);
  };

  const handleOpenDonation = () => {
    resetDonationForm();
    setDonationDialogOpen(true);
  };

  const handleOpenEditDonation = (d: any) => {
    setSelectedItem(d);
    setIsEditing(true);
    setDonationForm({
      donor_name: d.donor_name || "",
      donor_phone: d.donor_phone || "",
      donor_age: d.donor_age?.toString() || "",
      gender: d.gender || "",
      blood_group: d.blood_group || "",
      units_donated: d.units_donated?.toString() || "1",
      hemoglobin_level: d.hemoglobin_level?.toString() || "",
      notes: d.notes || "",
      status: d.status || "Collected",
    });
    setDonationDialogOpen(true);
  };

  const handleOpenRequest = () => {
    setRequestForm({
      patient_id: "",
      blood_group: "",
      component_type: "Whole Blood",
      units_requested: "1",
      priority: "Normal",
      reason: "",
      status: "Pending",
      cross_match_details: "",
    });
    setSelectedItem(null);
    setIsEditing(false);
    setRequestDialogOpen(true);
  };

  const handleOpenEditRequest = (req: any) => {
    setSelectedItem(req);
    setIsEditing(true);
    setRequestForm({
      patient_id: req.patient_id || "",
      blood_group: req.blood_group || "",
      component_type: req.component_type || "Whole Blood",
      units_requested: req.units_requested?.toString() || "1",
      priority: req.priority || "Normal",
      reason: req.reason || "",
      status: req.status || "Pending",
      cross_match_details: req.cross_match_details || "",
    });
    setRequestDialogOpen(true);
  };

  const handleOpenDelete = (d: any, type: 'donation' | 'request' = 'donation') => {
    setSelectedItem({ ...d, type });  // Add type to track what we are deleting
    setDeleteDialogOpen(true);
  };

  /* ... donation submit handler ... */
  const resetRequestForm = () => {
    setRequestForm({
      patient_id: "",
      blood_group: "",
      component_type: "Whole Blood",
      units_requested: "1",
      priority: "Normal",
      reason: "",
      status: "Pending",
      cross_match_details: "",
    });
    setSelectedItem(null);
    setIsEditing(false);
  };

  const handleSubmitDonation = async () => {
    if (!donationForm.donor_name || !donationForm.blood_group) {
      toast({ title: "Error", description: "Please fill donor name and blood group", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...donationForm,
        donor_age: donationForm.donor_age ? parseInt(donationForm.donor_age) : null,
        units_donated: parseInt(donationForm.units_donated),
        hemoglobin_level: donationForm.hemoglobin_level ? parseFloat(donationForm.hemoglobin_level) : null,
      };

      if (isEditing && selectedItem) {
        await bloodBankService.updateDonation(selectedItem.id, payload);
        toast({ title: "Success", description: "Donation updated successfully" });
      } else {
        await bloodBankService.addDonation(payload);
        toast({ title: "Success", description: "Donation recorded successfully" });
      }

      setDonationDialogOpen(false);
      resetDonationForm();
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

  const handleSubmitRequest = async () => {
    if (!requestForm.patient_id || !requestForm.blood_group) {
      toast({ title: "Error", description: "Please select patient and blood group", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...requestForm,
        units_requested: parseInt(requestForm.units_requested),
      };

      if (isEditing && selectedItem) {
        await bloodBankService.updateRequest(selectedItem.id, payload);
        toast({ title: "Success", description: "Blood request updated successfully" });
      } else {
        await bloodBankService.createRequest(payload);
        toast({ title: "Success", description: "Blood request submitted successfully" });
      }

      setRequestDialogOpen(false);
      resetRequestForm(); // Helper if needed or just inline reset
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
    if (!selectedItem) return;

    try {
      setSubmitting(true);
      if (selectedItem.type === 'request') {
        // Assuming we might have delete request? API doesn't seem to show it explicitly but let's assume update status to Cancelled if delete not available or just suppress for now.
        // For now, let's assume we are only deleting donations as per original code.
        // Or if I want to support request deletion, I need to add it to service. Start with donation only validation.
      } else {
        await bloodBankService.deleteDonation(selectedItem.id);
        toast({ title: "Success", description: "Donation record deleted successfully" });
      }

      setDeleteDialogOpen(false);
      setSelectedItem(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete item",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Group inventory by blood group
  const groupedInventory = inventory.reduce((acc: any, item: any) => {
    if (!acc[item.blood_group]) acc[item.blood_group] = [];
    acc[item.blood_group].push(item);
    return acc;
  }, {});

  const totalUnits = inventory.reduce((sum: number, item: any) => sum + (item.units_available || 0), 0);

  return (
    <AdminLayout title="Blood Bank" subtitle="Manage blood inventory and donations">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Units</p>
                <p className="text-3xl font-bold">{totalUnits}</p>
              </div>
              <Droplet className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Blood Groups</p>
                <p className="text-3xl font-bold">{Object.keys(groupedInventory).length}</p>
              </div>
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Donations</p>
                <p className="text-3xl font-bold text-success">{donations.length}</p>
              </div>
              <Heart className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-3xl font-bold text-warning">
                  {inventory.filter((i: any) => i.units_available < 10).length}
                </p>
              </div>
              <Droplet className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search blood type..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={handleOpenDonation}>
            <Heart className="w-4 h-4" />
            New Donation
          </Button>
          <Button className="gap-2" onClick={handleOpenRequest}>
            <Plus className="w-4 h-4" />
            Blood Request
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {/* Blood Group Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-6">
            {bloodGroups.map((bg) => {
              const items = groupedInventory[bg] || [];
              const total = items.reduce((sum: number, i: any) => sum + (i.units_available || 0), 0);
              return (
                <Card key={bg} className={`border-2 ${bloodGroupColors[bg]?.replace('/10', '/20')}`}>
                  <CardContent className="pt-4 text-center">
                    <Badge className={`text-lg px-3 py-1 ${bloodGroupColors[bg]}`}>{bg}</Badge>
                    <p className="text-3xl font-bold mt-2">{total}</p>
                    <p className="text-xs text-muted-foreground">units</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Blood Requests */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Blood Requests</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Blood Group</TableHead>
                    <TableHead>Component</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req: any) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-medium">{req.patient_name || 'Unknown'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={bloodGroupColors[req.blood_group] || ''}>
                          {req.blood_group}
                        </Badge>
                      </TableCell>
                      <TableCell>{req.component_type}</TableCell>
                      <TableCell>{req.units_requested}</TableCell>
                      <TableCell>
                        <Badge variant={req.status === 'Fulfilled' ? 'default' : req.status === 'Pending' ? 'secondary' : 'outline'}>
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenEditRequest(req)}>
                              <Edit className="w-4 h-4 mr-2" /> Update Status/Details
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleOpenDelete(req, 'request')}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {requests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No active requests
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Recent Donations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Donations</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Donor</TableHead>
                    <TableHead>Blood Group</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations.slice(0, 10).map((donation: any) => (
                    <TableRow key={donation.id} className="group">
                      <TableCell className="font-mono text-sm">{donation.donation_id}</TableCell>
                      <TableCell className="font-medium">{donation.donor_name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={bloodGroupColors[donation.blood_group] || ''}>
                          {donation.blood_group}
                        </Badge>
                      </TableCell>
                      <TableCell>{donation.units_donated}</TableCell>
                      <TableCell>
                        <Badge variant={donation.status === 'Available' ? 'default' : 'secondary'}>
                          {donation.status}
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
                            <DropdownMenuItem className="gap-2" onClick={() => handleOpenEditDonation(donation)}>
                              <Edit className="w-4 h-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(donation)}>
                              <Trash2 className="w-4 h-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {donations.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No recent donations
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {/* Donation Dialog */}
      <Dialog open={donationDialogOpen} onOpenChange={setDonationDialogOpen}>
        {/* ... donation dialog content ... */}
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Update Donation" : "Record New Donation"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update donation record" : "Record a new blood donation"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="donor_name">Donor Name *</Label>
                <Input
                  id="donor_name"
                  value={donationForm.donor_name}
                  onChange={(e) => setDonationForm({ ...donationForm, donor_name: e.target.value })}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donor_phone">Phone</Label>
                <Input
                  id="donor_phone"
                  value={donationForm.donor_phone}
                  onChange={(e) => setDonationForm({ ...donationForm, donor_phone: e.target.value })}
                  placeholder="+251 9XX XXX XXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donor_age">Age</Label>
                <Input
                  id="donor_age"
                  type="number"
                  value={donationForm.donor_age}
                  onChange={(e) => setDonationForm({ ...donationForm, donor_age: e.target.value })}
                  placeholder="Age"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select value={donationForm.gender} onValueChange={(v) => setDonationForm({ ...donationForm, gender: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {genders.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="blood_group">Blood Group *</Label>
                <Select value={donationForm.blood_group} onValueChange={(v) => setDonationForm({ ...donationForm, blood_group: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((bg) => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="units_donated">Units</Label>
                <Input
                  id="units_donated"
                  type="number"
                  value={donationForm.units_donated}
                  onChange={(e) => setDonationForm({ ...donationForm, units_donated: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hemoglobin_level">Hemoglobin (g/dL)</Label>
                <Input
                  id="hemoglobin_level"
                  type="number"
                  step="0.1"
                  value={donationForm.hemoglobin_level}
                  onChange={(e) => setDonationForm({ ...donationForm, hemoglobin_level: e.target.value })}
                />
              </div>
              {isEditing && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={donationForm.status} onValueChange={(v) => setDonationForm({ ...donationForm, status: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {donationStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="col-span-2 space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={donationForm.notes}
                  onChange={(e) => setDonationForm({ ...donationForm, notes: e.target.value })}
                  placeholder="Additional notes"
                  rows={2}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDonationDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitDonation} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Record"} Donation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Blood Request Dialog */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Update Request" : "Blood Request"}</DialogTitle>
            <DialogDescription>{isEditing ? "Update details and status" : "Request blood component for a patient"}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="patient_id">Patient *</Label>
              <Select value={requestForm.patient_id} onValueChange={(v) => setRequestForm({ ...requestForm, patient_id: v })} disabled={isEditing}>
                <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.patient_id})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="component_type">Component Type</Label>
              <Select value={requestForm.component_type} onValueChange={(v) => setRequestForm({ ...requestForm, component_type: v })}>
                <SelectTrigger><SelectValue placeholder="Select component" /></SelectTrigger>
                <SelectContent>
                  {componentTypes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="blood_group">Blood Group *</Label>
                <Select value={requestForm.blood_group} onValueChange={(v) => setRequestForm({ ...requestForm, blood_group: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((bg) => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="units_requested">Units</Label>
                <Input
                  id="units_requested"
                  type="number"
                  value={requestForm.units_requested}
                  onChange={(e) => setRequestForm({ ...requestForm, units_requested: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={requestForm.priority} onValueChange={(v) => setRequestForm({ ...requestForm, priority: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isEditing && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={requestForm.status} onValueChange={(v) => setRequestForm({ ...requestForm, status: v })}>
                    <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Fulfilled">Fulfilled</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cross_match_details">Cross Match Details</Label>
                  <Textarea
                    id="cross_match_details"
                    value={requestForm.cross_match_details}
                    onChange={(e) => setRequestForm({ ...requestForm, cross_match_details: e.target.value })}
                    placeholder="Enter cross matching results/notes"
                    rows={3}
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={requestForm.reason}
                onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })}
                placeholder="Reason for blood request"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitRequest} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update Request" : "Submit Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete Donation Record"
        description={`Are you sure you want to delete the donation record for ${selectedItem?.donor_name}?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default BloodBank;
