import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Package, Wrench, Plus, Loader2, Search, Trash2, Edit, AlertTriangle, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { assetService, Asset } from "@/services/assetService";

const CATEGORIES = ['Medical Equipment', 'Furniture', 'IT Equipment', 'Vehicle', 'Utility', 'Laboratory', 'Imaging', 'Surgical'];
const STATUSES = ['Active', 'Under Maintenance', 'Retired', 'Disposed', 'In Storage'];
const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor', 'Non-functional'];

const Assets = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [dueMaintenance, setDueMaintenance] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [form, setForm] = useState({
    name: "", category: "Medical Equipment", description: "", manufacturer: "", model: "",
    serial_number: "", purchase_date: "", purchase_price: "", depreciation_rate: "10",
    location: "", department: "", assigned_to: "", status: "Active",
    condition_rating: "Good", warranty_expiry: "", next_maintenance_date: "", supplier: "", notes: "",
  });
  const { toast } = useToast();

  useEffect(() => { fetchData(); }, [filterCategory, filterStatus]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 100 };
      if (filterCategory && filterCategory !== 'all') params.category = filterCategory;
      if (filterStatus && filterStatus !== 'all') params.status = filterStatus;
      const [listRes, statsRes, dueRes] = await Promise.all([
        assetService.getAll(params),
        assetService.getStats(),
        assetService.getDueMaintenance().catch(() => []),
      ]);
      setAssets(listRes.data || []);
      setStats(statsRes);
      setDueMaintenance(dueRes || []);
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to load assets", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingAsset(null);
    setForm({
      name: "", category: "Medical Equipment", description: "", manufacturer: "", model: "",
      serial_number: "", purchase_date: "", purchase_price: "", depreciation_rate: "10",
      location: "", department: "", assigned_to: "", status: "Active",
      condition_rating: "Good", warranty_expiry: "", next_maintenance_date: "", supplier: "", notes: ""
    });
    setDialogOpen(true);
  };

  const openEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setForm({
      name: asset.name, category: asset.category, description: asset.description || "",
      manufacturer: asset.manufacturer || "", model: asset.model || "",
      serial_number: asset.serial_number || "",
      purchase_date: asset.purchase_date ? new Date(asset.purchase_date).toISOString().split('T')[0] : "",
      purchase_price: String(asset.purchase_price || ""),
      depreciation_rate: String(asset.depreciation_rate || "10"),
      location: asset.location || "", department: asset.department || "",
      assigned_to: (asset as any).assigned_to || "", status: asset.status,
      condition_rating: asset.condition_rating,
      warranty_expiry: asset.warranty_expiry ? new Date(asset.warranty_expiry).toISOString().split('T')[0] : "",
      next_maintenance_date: (asset as any).next_maintenance_date ? new Date((asset as any).next_maintenance_date).toISOString().split('T')[0] : "",
      supplier: asset.supplier || "", notes: asset.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...form,
        purchase_price: parseFloat(form.purchase_price) || 0,
        depreciation_rate: parseFloat(form.depreciation_rate) || 10,
        purchase_date: form.purchase_date || null,
        warranty_expiry: form.warranty_expiry || null,
        next_maintenance_date: form.next_maintenance_date || null,
      };
      if (editingAsset) {
        await assetService.update(editingAsset.id, payload);
        toast({ title: "Success", description: "Asset updated" });
      } else {
        await assetService.create(payload);
        toast({ title: "Success", description: "Asset created" });
      }
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message || "Failed to save asset", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await assetService.delete(id);
      toast({ title: "Success", description: "Asset deleted" });
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const filtered = assets.filter(
    (a) => a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.asset_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.manufacturer || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatETB = (amount: number) => `ETB ${(amount || 0).toLocaleString()}`;

  const statusColor = (s: string) => {
    switch (s) {
      case 'Active': return 'default';
      case 'Under Maintenance': return 'secondary';
      case 'Retired': return 'outline';
      case 'Disposed': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <AdminLayout title="Assets" subtitle="Manage hospital assets and equipment">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Assets</p>
                <p className="text-3xl font-bold">{stats?.totals?.total_assets || 0}</p>
              </div>
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-3xl font-bold text-green-600">{stats?.totals?.active_count || 0}</p>
              </div>
              <Package className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Maintenance Due</p>
                <p className="text-3xl font-bold text-yellow-600">{dueMaintenance.length}</p>
              </div>
              <Wrench className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">{formatETB(stats?.totals?.total_current_value || 0)}</p>
              </div>
              <Package className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex gap-3 items-center flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search assets..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button className="gap-2" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Add Asset
        </Button>
      </div>

      {/* Table */}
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
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((asset) => (
                  <TableRow key={asset.id}>
                    <TableCell className="font-mono text-sm">{asset.asset_code}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{asset.name}</p>
                        {asset.manufacturer && <p className="text-xs text-muted-foreground">{asset.manufacturer}</p>}
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="secondary">{asset.category}</Badge></TableCell>
                    <TableCell className="text-sm">{asset.location || 'N/A'}</TableCell>
                    <TableCell className="text-sm">{formatETB(asset.current_value)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        asset.condition_rating === 'Excellent' ? 'border-green-500 text-green-600' :
                          asset.condition_rating === 'Good' ? 'border-blue-500 text-blue-600' :
                            asset.condition_rating === 'Fair' ? 'border-yellow-500 text-yellow-600' :
                              'border-red-500 text-red-600'
                      }>{asset.condition_rating}</Badge>
                    </TableCell>
                    <TableCell><Badge variant={statusColor(asset.status) as any}>{asset.status}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(asset)}><Edit className="w-3 h-3" /></Button>
                        <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDelete(asset.id)}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No assets found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Maintenance Alerts */}
      {dueMaintenance.length > 0 && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-yellow-500" /> Maintenance Due</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {dueMaintenance.map((a) => (
              <div key={a.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium">{a.name}</p>
                  <p className="text-sm text-muted-foreground">{a.location} • Due: {a.next_maintenance_date}</p>
                </div>
                <Badge variant="outline" className="border-yellow-500 text-yellow-600">Due</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingAsset ? 'Edit Asset' : 'Add New Asset'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Digital X-Ray Machine" /></div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Manufacturer</Label><Input value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} placeholder="e.g. GE Healthcare" /></div>
            <div><Label>Model</Label><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
            <div><Label>Serial Number</Label><Input value={form.serial_number} onChange={(e) => setForm({ ...form, serial_number: e.target.value })} /></div>
            <div><Label>Purchase Date</Label><Input type="date" value={form.purchase_date} onChange={(e) => setForm({ ...form, purchase_date: e.target.value })} /></div>
            <div><Label>Purchase Price (ETB)</Label><Input type="number" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} /></div>
            <div><Label>Depreciation Rate (%)</Label><Input type="number" value={form.depreciation_rate} onChange={(e) => setForm({ ...form, depreciation_rate: e.target.value })} placeholder="10" /></div>
            <div><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Radiology Dept" /></div>
            <div><Label>Department</Label><Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. ICU, OPD" /></div>
            <div><Label>Assigned To</Label><Input value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} placeholder="Staff member or team" /></div>
            <div><Label>Condition</Label>
              <Select value={form.condition_rating} onValueChange={(v) => setForm({ ...form, condition_rating: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CONDITIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Warranty Expiry</Label><Input type="date" value={form.warranty_expiry} onChange={(e) => setForm({ ...form, warranty_expiry: e.target.value })} /></div>
            <div><Label>Next Maintenance</Label><Input type="date" value={form.next_maintenance_date} onChange={(e) => setForm({ ...form, next_maintenance_date: e.target.value })} /></div>
            <div><Label>Supplier</Label><Input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} /></div>
            <div className="col-span-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Asset description..." /></div>
            <div className="col-span-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingAsset ? 'Update' : 'Create'} Asset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Assets;
