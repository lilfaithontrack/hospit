import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Search, Loader2, Bed, Building, MoreVertical, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { roomService } from "@/services/facilityService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const wardTypes = ["General", "Private", "Semi-Private", "ICU", "Pediatric", "Maternity", "Surgical", "Emergency"];
const bedStatuses = ["Available", "Occupied", "Maintenance", "Reserved"];

const Rooms = () => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [wardDialogOpen, setWardDialogOpen] = useState(false);
  const [bedDialogOpen, setBedDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteType, setDeleteType] = useState<'ward' | 'bed'>('ward');
  const { toast } = useToast();

  const [wardForm, setWardForm] = useState({
    name: "",
    type: "",
    floor: "",
    total_beds: "",
    description: "",
  });

  const [bedForm, setBedForm] = useState({
    bed_number: "",
    ward_id: "",
    bed_type: "Standard",
    status: "Available",
    daily_rate: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, wardsRes, bedsRes] = await Promise.all([
        roomService.getAllRooms({ limit: 100 }).catch(() => ({ data: [] })),
        roomService.getAllWards({ limit: 100 }).catch(() => ({ data: [] })),
        roomService.getAllBeds({ limit: 200 }).catch(() => ({ data: [] })),
      ]);
      setRooms(roomsRes.data || []);
      setWards(wardsRes.data || []);
      setBeds(bedsRes.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load room data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetWardForm = () => {
    setWardForm({ name: "", type: "", floor: "", total_beds: "", description: "" });
    setSelectedItem(null);
    setIsEditing(false);
  };

  const resetBedForm = () => {
    setBedForm({ bed_number: "", ward_id: "", bed_type: "Standard", status: "Available", daily_rate: "" });
    setSelectedItem(null);
    setIsEditing(false);
  };

  const handleOpenWardCreate = () => {
    resetWardForm();
    setWardDialogOpen(true);
  };

  const handleOpenWardEdit = (ward: any) => {
    setSelectedItem(ward);
    setIsEditing(true);
    setWardForm({
      name: ward.name || "",
      type: ward.type || "",
      floor: ward.floor?.toString() || "",
      total_beds: ward.total_beds?.toString() || "",
      description: ward.description || "",
    });
    setWardDialogOpen(true);
  };

  const handleOpenBedCreate = (wardId?: string) => {
    resetBedForm();
    if (wardId) setBedForm(prev => ({ ...prev, ward_id: wardId }));
    setBedDialogOpen(true);
  };

  const handleOpenDelete = (item: any, type: 'ward' | 'bed') => {
    setSelectedItem(item);
    setDeleteType(type);
    setDeleteDialogOpen(true);
  };

  const handleSubmitWard = async () => {
    if (!wardForm.name || !wardForm.type) {
      toast({ title: "Error", description: "Please fill ward name and type", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...wardForm,
        floor: wardForm.floor ? parseInt(wardForm.floor) : 1,
        total_beds: wardForm.total_beds ? parseInt(wardForm.total_beds) : 0,
      };

      if (isEditing && selectedItem) {
        await roomService.updateWard(selectedItem.id, payload);
        toast({ title: "Success", description: "Ward updated successfully" });
      } else {
        await roomService.createWard(payload);
        toast({ title: "Success", description: "Ward added successfully" });
      }

      setWardDialogOpen(false);
      resetWardForm();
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

  const handleSubmitBed = async () => {
    if (!bedForm.bed_number || !bedForm.ward_id) {
      toast({ title: "Error", description: "Please fill bed number and select ward", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...bedForm,
        daily_rate: bedForm.daily_rate ? parseFloat(bedForm.daily_rate) : null,
      };

      await roomService.createBed(payload);
      toast({ title: "Success", description: "Bed added successfully" });

      setBedDialogOpen(false);
      resetBedForm();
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
      if (deleteType === 'ward') {
        await roomService.deleteWard(selectedItem.id);
        toast({ title: "Success", description: "Ward deleted successfully" });
      } else {
        await roomService.deleteBed(selectedItem.id);
        toast({ title: "Success", description: "Bed deleted successfully" });
      }
      setDeleteDialogOpen(false);
      setSelectedItem(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalBeds = beds.length;
  const availableBeds = beds.filter((b: any) => b.status === 'Available').length;
  const occupiedBeds = beds.filter((b: any) => b.status === 'Occupied').length;

  return (
    <AdminLayout title="Rooms & Wards" subtitle="Manage hospital rooms, wards, and beds">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Wards</p>
                <p className="text-3xl font-bold">{wards.length}</p>
              </div>
              <Building className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Beds</p>
                <p className="text-3xl font-bold">{totalBeds}</p>
              </div>
              <Bed className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available</p>
                <p className="text-3xl font-bold text-success">{availableBeds}</p>
              </div>
              <Bed className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Occupied</p>
                <p className="text-3xl font-bold text-warning">{occupiedBeds}</p>
              </div>
              <Bed className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search wards..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => handleOpenBedCreate()}>
            <Plus className="w-4 h-4" />
            Add Bed
          </Button>
          <Button className="gap-2" onClick={handleOpenWardCreate}>
            <Plus className="w-4 h-4" />
            Add Ward
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wards.filter((w: any) => w.name?.toLowerCase().includes(searchTerm.toLowerCase())).map((ward: any) => {
            const wardBeds = beds.filter((b: any) => b.ward_id === ward.id);
            const available = wardBeds.filter((b: any) => b.status === 'Available').length;
            return (
              <Card key={ward.id} className="group">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <span>{ward.name}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Floor {ward.floor}</Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenWardEdit(ward)}>
                            <Edit className="w-4 h-4" /> Edit Ward
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenBedCreate(ward.id)}>
                            <Plus className="w-4 h-4" /> Add Bed
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(ward, 'ward')}>
                            <Trash2 className="w-4 h-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Type</span>
                    <Badge variant="secondary">{ward.type}</Badge>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Total Beds</span>
                    <span className="font-medium">{ward.total_beds}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Available</span>
                    <Badge variant="outline" className={available > 0 ? 'border-success text-success' : 'border-destructive text-destructive'}>
                      {ward.available_beds || available}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {wards.length === 0 && !loading && (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center text-muted-foreground">
                No wards found
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Ward Dialog */}
      <Dialog open={wardDialogOpen} onOpenChange={setWardDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Ward" : "Add New Ward"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update ward details" : "Add a new ward to the hospital"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Ward Name *</Label>
              <Input
                id="name"
                value={wardForm.name}
                onChange={(e) => setWardForm({ ...wardForm, name: e.target.value })}
                placeholder="e.g., General Ward A"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Ward Type *</Label>
                <Select value={wardForm.type} onValueChange={(v) => setWardForm({ ...wardForm, type: v })}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {wardTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="floor">Floor</Label>
                <Input
                  id="floor"
                  type="number"
                  value={wardForm.floor}
                  onChange={(e) => setWardForm({ ...wardForm, floor: e.target.value })}
                  placeholder="1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="total_beds">Total Beds</Label>
              <Input
                id="total_beds"
                type="number"
                value={wardForm.total_beds}
                onChange={(e) => setWardForm({ ...wardForm, total_beds: e.target.value })}
                placeholder="Number of beds"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setWardDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitWard} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Add"} Ward
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bed Dialog */}
      <Dialog open={bedDialogOpen} onOpenChange={setBedDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Bed</DialogTitle>
            <DialogDescription>Add a new bed to a ward</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="ward_id">Ward *</Label>
              <Select value={bedForm.ward_id} onValueChange={(v) => setBedForm({ ...bedForm, ward_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select ward" /></SelectTrigger>
                <SelectContent>
                  {wards.map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bed_number">Bed Number *</Label>
                <Input
                  id="bed_number"
                  value={bedForm.bed_number}
                  onChange={(e) => setBedForm({ ...bedForm, bed_number: e.target.value })}
                  placeholder="e.g., B-101"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bed_type">Bed Type</Label>
                <Select value={bedForm.bed_type} onValueChange={(v) => setBedForm({ ...bedForm, bed_type: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Standard">Standard</SelectItem>
                    <SelectItem value="Electric">Electric</SelectItem>
                    <SelectItem value="Pediatric">Pediatric</SelectItem>
                    <SelectItem value="ICU">ICU</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={bedForm.status} onValueChange={(v) => setBedForm({ ...bedForm, status: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {bedStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="daily_rate">Daily Rate (ETB)</Label>
                <Input
                  id="daily_rate"
                  type="number"
                  value={bedForm.daily_rate}
                  onChange={(e) => setBedForm({ ...bedForm, daily_rate: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBedDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitBed} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Add Bed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title={`Delete ${deleteType === 'ward' ? 'Ward' : 'Bed'}`}
        description={`Are you sure you want to delete ${deleteType === 'ward' ? selectedItem?.name : `bed ${selectedItem?.bed_number}`}?`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default Rooms;
