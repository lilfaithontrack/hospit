import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Bill {
  id: string;
  patient: string;
  date: string;
  services: string;
  amount: number;
  insurance: string;
  insuranceCover: number;
  patientDue: number;
  status: string;
}

interface BillingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bill?: Bill | null;
  onSave: (bill: Omit<Bill, "id"> & { id?: string }) => void;
}

const insuranceProviders = ["BlueCross", "Aetna", "UnitedHealth", "Cigna", "Medicare", "Medicaid", "None"];

const initialFormState = {
  patient: "",
  date: new Date().toISOString().split("T")[0],
  services: "",
  amount: 0,
  insurance: "None",
  insuranceCover: 0,
  patientDue: 0,
  status: "Pending",
};

export function BillingFormDialog({ open, onOpenChange, bill, onSave }: BillingFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (bill) {
      setFormData({
        patient: bill.patient,
        date: bill.date,
        services: bill.services,
        amount: bill.amount,
        insurance: bill.insurance,
        insuranceCover: bill.insuranceCover,
        patientDue: bill.patientDue,
        status: bill.status,
      });
    } else {
      setFormData(initialFormState);
    }
  }, [bill, open]);

  useEffect(() => {
    const patientDue = formData.amount - formData.insuranceCover;
    setFormData((prev) => ({ ...prev, patientDue: Math.max(0, patientDue) }));
  }, [formData.amount, formData.insuranceCover]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(bill ? { ...formData, id: bill.id } : formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{bill ? "Edit Bill" : "Create New Bill"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient">Patient Name</Label>
                <Input
                  id="patient"
                  value={formData.patient}
                  onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
                  required
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Bill Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="services">Services Rendered</Label>
              <Input
                id="services"
                value={formData.services}
                onChange={(e) => setFormData({ ...formData, services: e.target.value })}
                placeholder="Consultation + Lab Tests"
                required
                maxLength={200}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Total Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  min={0}
                  step={0.01}
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="insurance">Insurance</Label>
                <Select value={formData.insurance} onValueChange={(value) => setFormData({ ...formData, insurance: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {insuranceProviders.map((ins) => (
                      <SelectItem key={ins} value={ins}>{ins}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="insuranceCover">Insurance Cover ($)</Label>
                <Input
                  id="insuranceCover"
                  type="number"
                  min={0}
                  step={0.01}
                  value={formData.insuranceCover}
                  onChange={(e) => setFormData({ ...formData, insuranceCover: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientDue">Patient Due ($)</Label>
                <Input id="patientDue" type="number" value={formData.patientDue} readOnly className="bg-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Payment Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Partial">Partial</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{bill ? "Update" : "Create"} Bill</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
