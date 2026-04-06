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
import { Plus, Search, Filter, MoreVertical, Eye, Edit, Trash2, Loader2, CreditCard, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { billingService } from "@/services/billingService";
import { patientService } from "@/services/patientService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const statusStyles: Record<string, string> = {
  Pending: "bg-warning/10 text-warning border-warning/20",
  Paid: "bg-success/10 text-success border-success/20",
  Partial: "bg-info/10 text-info border-info/20",
  Overdue: "bg-destructive/10 text-destructive border-destructive/20",
  Cancelled: "bg-muted text-muted-foreground border-border",
};

const paymentStatuses = ["Pending", "Partial", "Paid", "Overdue", "Cancelled"];
const paymentMethods = ["Cash", "Card", "Bank Transfer", "Insurance", "Mobile Payment"];

const Billing = () => {
  const [bills, setBills] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    patient_id: "",
    bill_date: new Date().toISOString().split("T")[0],
    total_amount: "",
    discount: "0",
    notes: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    payment_method: "Cash",
    reference_number: "",
    notes: "",
  });

  useEffect(() => {
    fetchData();
    fetchLookups();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await billingService.getAllBills({ limit: 100 });
      setBills(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load bills",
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

  const resetForm = () => {
    setFormData({
      patient_id: "",
      bill_date: new Date().toISOString().split("T")[0],
      total_amount: "",
      discount: "0",
      notes: "",
    });
    setSelectedBill(null);
    setIsEditing(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (bill: any) => {
    setSelectedBill(bill);
    setIsEditing(true);
    setFormData({
      patient_id: bill.patient_id || "",
      bill_date: bill.bill_date?.split("T")[0] || new Date().toISOString().split("T")[0],
      total_amount: bill.total_amount?.toString() || "",
      discount: bill.discount?.toString() || "0",
      notes: bill.notes || "",
    });
    setDialogOpen(true);
  };

  const handleOpenPayment = (bill: any) => {
    setSelectedBill(bill);
    setPaymentForm({
      amount: ((bill.total_amount || 0) - (bill.paid_amount || 0)).toString(),
      payment_method: "Cash",
      reference_number: "",
      notes: "",
    });
    setPaymentDialogOpen(true);
  };

  const handleOpenDelete = (bill: any) => {
    setSelectedBill(bill);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.total_amount) {
      toast({ title: "Error", description: "Please select patient and enter amount", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        total_amount: parseFloat(formData.total_amount),
        discount: parseFloat(formData.discount),
      };

      if (isEditing && selectedBill) {
        await billingService.updateBill(selectedBill.id, payload);
        toast({ title: "Success", description: "Bill updated successfully" });
      } else {
        await billingService.createBill(payload);
        toast({ title: "Success", description: "Bill created successfully" });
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

  const handleSubmitPayment = async () => {
    if (!paymentForm.amount || !selectedBill) {
      toast({ title: "Error", description: "Please enter payment amount", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      await billingService.recordPayment(selectedBill.id, {
        ...paymentForm,
        amount: parseFloat(paymentForm.amount),
      });
      toast({ title: "Success", description: "Payment recorded successfully" });
      setPaymentDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Payment failed",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedBill) return;

    try {
      setSubmitting(true);
      await billingService.deleteBill(selectedBill.id);
      toast({ title: "Success", description: "Bill deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedBill(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete bill",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBills = bills.filter(
    (bill) =>
      bill.bill_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.patient_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatCurrency = (amount: number) => {
    return `ETB ${(amount || 0).toLocaleString()}`;
  };

  return (
    <AdminLayout title="Billing" subtitle="Manage patient bills and payments">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bills</p>
                <p className="text-2xl font-bold">{bills.length}</p>
              </div>
              <CreditCard className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-warning">{bills.filter(b => b.payment_status === 'Pending').length}</p>
              </div>
              <DollarSign className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Paid</p>
                <p className="text-2xl font-bold text-success">{bills.filter(b => b.payment_status === 'Paid').length}</p>
              </div>
              <DollarSign className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(bills.reduce((sum, b) => sum + (b.paid_amount || 0), 0))}</p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search bills..."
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
          Create Bill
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
                  <TableHead>Bill No.</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow key={bill.id} className="group">
                    <TableCell className="font-mono text-sm">{bill.bill_number}</TableCell>
                    <TableCell className="font-medium">{bill.patient_name || 'Unknown'}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(bill.bill_date || bill.created_at)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(bill.total_amount)}</TableCell>
                    <TableCell className="text-success">{formatCurrency(bill.paid_amount)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[bill.payment_status] || ''}>
                        {bill.payment_status}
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
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenPayment(bill)}>
                            <DollarSign className="w-4 h-4" /> Record Payment
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(bill)}>
                            <Edit className="w-4 h-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(bill)}>
                            <Trash2 className="w-4 h-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredBills.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No bills found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Bill Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Bill" : "Create New Bill"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update bill details" : "Create a new patient bill"}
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
              <Label htmlFor="bill_date">Bill Date</Label>
              <Input
                id="bill_date"
                type="date"
                value={formData.bill_date}
                onChange={(e) => setFormData({ ...formData, bill_date: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="total_amount">Total Amount (ETB) *</Label>
                <Input
                  id="total_amount"
                  type="number"
                  step="0.01"
                  value={formData.total_amount}
                  onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="discount">Discount (ETB)</Label>
                <Input
                  id="discount"
                  type="number"
                  step="0.01"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Bill description or notes"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Create"} Bill
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record payment for Bill #{selectedBill?.bill_number}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex justify-between text-sm">
                <span>Total Amount:</span>
                <span className="font-medium">{formatCurrency(selectedBill?.total_amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Already Paid:</span>
                <span className="font-medium text-success">{formatCurrency(selectedBill?.paid_amount)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium border-t mt-2 pt-2">
                <span>Balance Due:</span>
                <span className="text-warning">{formatCurrency((selectedBill?.total_amount || 0) - (selectedBill?.paid_amount || 0))}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Payment Amount (ETB) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_method">Payment Method</Label>
              <Select value={paymentForm.payment_method} onValueChange={(v) => setPaymentForm({ ...paymentForm, payment_method: v })}>
                <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reference_number">Reference Number</Label>
              <Input
                id="reference_number"
                value={paymentForm.reference_number}
                onChange={(e) => setPaymentForm({ ...paymentForm, reference_number: e.target.value })}
                placeholder="Transaction/Receipt number"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitPayment} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete Bill"
        description={`Are you sure you want to delete bill #${selectedBill?.bill_number}? This action cannot be undone.`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default Billing;
