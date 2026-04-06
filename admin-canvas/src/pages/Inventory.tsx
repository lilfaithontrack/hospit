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
import { Boxes, TrendingDown, Plus, Loader2, Search, Trash2, Edit, ArrowUpDown, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryService, InventoryItem } from "@/services/inventoryService";

const CATEGORIES = ['Medical Supplies', 'Cleaning', 'Office', 'Kitchen', 'Linen', 'PPE', 'Laboratory', 'Surgical', 'General'];

const Inventory = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [form, setForm] = useState({
    name: "", category: "General", description: "", unit_of_measure: "Piece",
    stock_quantity: "", min_stock_level: "10", max_stock_level: "1000", reorder_level: "20",
    unit_cost: "", supplier: "", location: "", notes: "",
  });
  const [txForm, setTxForm] = useState({
    transaction_type: "Received", quantity: "", department: "", notes: "",
  });
  const { toast } = useToast();

  useEffect(() => { fetchData(); }, [filterCategory]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 100 };
      if (filterCategory && filterCategory !== 'all') params.category = filterCategory;
      const [listRes, statsRes, lowRes] = await Promise.all([
        inventoryService.getAll(params),
        inventoryService.getStats(),
        inventoryService.getLowStock().catch(() => []),
      ]);
      setItems(listRes.data || []);
      setStats(statsRes);
      setLowStock(lowRes || []);
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to load inventory", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingItem(null);
    setForm({
      name: "", category: "General", description: "", unit_of_measure: "Piece",
      stock_quantity: "", min_stock_level: "10", max_stock_level: "1000", reorder_level: "20",
      unit_cost: "", supplier: "", location: "", notes: ""
    });
    setDialogOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setForm({
      name: item.name, category: item.category, description: item.description || "",
      unit_of_measure: item.unit_of_measure, stock_quantity: String(item.stock_quantity),
      min_stock_level: String(item.min_stock_level),
      max_stock_level: String((item as any).max_stock_level || 1000),
      reorder_level: String((item as any).reorder_level || 20),
      unit_cost: String(item.unit_cost),
      supplier: item.supplier || "", location: item.location || "", notes: item.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...form,
        stock_quantity: parseInt(form.stock_quantity) || 0,
        min_stock_level: parseInt(form.min_stock_level) || 10,
        max_stock_level: parseInt(form.max_stock_level) || 1000,
        reorder_level: parseInt(form.reorder_level) || 20,
        unit_cost: parseFloat(form.unit_cost) || 0,
      };
      if (editingItem) {
        await inventoryService.update(editingItem.id, payload);
        toast({ title: "Success", description: "Item updated" });
      } else {
        await inventoryService.create(payload);
        toast({ title: "Success", description: "Item created" });
      }
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message || "Failed to save", variant: "destructive" });
    }
  };

  const handleTransaction = async () => {
    if (!selectedItem) return;
    try {
      await inventoryService.addTransaction(selectedItem.id, {
        ...txForm,
        quantity: parseInt(txForm.quantity) || 0,
      });
      toast({ title: "Success", description: "Transaction recorded" });
      setTransactionOpen(false);
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to record transaction", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await inventoryService.delete(id);
      toast({ title: "Success", description: "Item deleted" });
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const filtered = items.filter(
    (i) => i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.item_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatETB = (amount: number) => `ETB ${(amount || 0).toLocaleString()}`;

  return (
    <AdminLayout title="Inventory" subtitle="Hospital inventory management">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="text-3xl font-bold">{stats?.totals?.total_items || 0}</p>
              </div>
              <Boxes className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Stock</p>
                <p className="text-3xl font-bold">{(stats?.totals?.total_stock || 0).toLocaleString()}</p>
              </div>
              <Boxes className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-3xl font-bold text-yellow-600">{stats?.totals?.low_stock_count || 0}</p>
              </div>
              <TrendingDown className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">{formatETB(stats?.totals?.total_value || 0)}</p>
              </div>
              <Boxes className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <Card className="mb-6 border-yellow-500/50">
          <CardHeader className="py-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-500" /> Low Stock Alerts ({lowStock.length} items)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex gap-2 flex-wrap">
              {lowStock.slice(0, 5).map((item) => (
                <Badge key={item.id} variant="outline" className="border-yellow-500 text-yellow-600">
                  {item.name}: {item.stock_quantity}/{item.min_stock_level}
                </Badge>
              ))}
              {lowStock.length > 5 && <Badge variant="secondary">+{lowStock.length - 5} more</Badge>}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex gap-3 items-center">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search items..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button className="gap-2" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Add Item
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
                  <TableHead>Stock</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Unit Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-sm">{item.item_code}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        {item.supplier && <p className="text-xs text-muted-foreground">{item.supplier}</p>}
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="secondary">{item.category}</Badge></TableCell>
                    <TableCell>
                      <span className={item.stock_quantity <= item.min_stock_level ? 'text-red-600 font-bold' : ''}>
                        {item.stock_quantity}
                      </span>
                      <span className="text-xs text-muted-foreground"> / min {item.min_stock_level}</span>
                    </TableCell>
                    <TableCell className="text-sm">{item.unit_of_measure}</TableCell>
                    <TableCell className="text-sm">{formatETB(item.unit_cost)}</TableCell>
                    <TableCell>
                      {item.stock_quantity <= 0 ? (
                        <Badge variant="destructive">Out of Stock</Badge>
                      ) : item.stock_quantity <= item.min_stock_level ? (
                        <Badge variant="outline" className="border-yellow-500 text-yellow-600">Low Stock</Badge>
                      ) : (
                        <Badge variant="default">In Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => { setSelectedItem(item); setTxForm({ transaction_type: "Received", quantity: "", department: "", notes: "" }); setTransactionOpen(true); }}>
                          <ArrowUpDown className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDelete(item.id)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No items found</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Surgical Gloves" /></div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Unit of Measure</Label><Input value={form.unit_of_measure} onChange={(e) => setForm({ ...form, unit_of_measure: e.target.value })} placeholder="Box, Pack, Roll, etc." /></div>
            <div><Label>Stock Quantity</Label><Input type="number" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} /></div>
            <div><Label>Min Stock Level</Label><Input type="number" value={form.min_stock_level} onChange={(e) => setForm({ ...form, min_stock_level: e.target.value })} /></div>
            <div><Label>Max Stock Level</Label><Input type="number" value={form.max_stock_level} onChange={(e) => setForm({ ...form, max_stock_level: e.target.value })} /></div>
            <div><Label>Reorder Level</Label><Input type="number" value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} /></div>
            <div><Label>Unit Cost (ETB)</Label><Input type="number" value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: e.target.value })} /></div>
            <div><Label>Supplier</Label><Input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} /></div>
            <div className="col-span-2"><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Main Warehouse" /></div>
            <div className="col-span-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Item description..." /></div>
            <div className="col-span-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingItem ? 'Update' : 'Create'} Item</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transaction Dialog */}
      <Dialog open={transactionOpen} onOpenChange={setTransactionOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Stock Transaction — {selectedItem?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Type</Label>
              <Select value={txForm.transaction_type} onValueChange={(v) => setTxForm({ ...txForm, transaction_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Received">Received (Restock)</SelectItem>
                  <SelectItem value="Issued">Issued (Used)</SelectItem>
                  <SelectItem value="Returned">Returned</SelectItem>
                  <SelectItem value="Adjusted">Adjusted</SelectItem>
                  <SelectItem value="Disposed">Disposed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Quantity</Label><Input type="number" value={txForm.quantity} onChange={(e) => setTxForm({ ...txForm, quantity: e.target.value })} /></div>
            <div><Label>Department</Label><Input value={txForm.department} onChange={(e) => setTxForm({ ...txForm, department: e.target.value })} placeholder="e.g. ICU, Emergency" /></div>
            <div><Label>Notes</Label><Textarea value={txForm.notes} onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })} rows={2} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransactionOpen(false)}>Cancel</Button>
            <Button onClick={handleTransaction}>Record Transaction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Inventory;
