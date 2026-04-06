import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  lastVisit: string;
  status: string;
  insurance: string;
  address?: string;
  email?: string;
  blood_group?: string;
  region?: string;
  subcity?: string;
  woreda?: string;
  house_number?: string;
}

const REGIONS = [
  "Addis Ababa", "Afar", "Amhara", "Benishangul-Gumuz", "Dire Dawa",
  "Gambela", "Harari", "Oromia", "Sidama", "Somali",
  "South West Ethiopia", "Southern Nations", "Tigray"
];

const ADDIS_ABABA_SUBCITIES = [
  "Addis Ketema", "Akaky Kaliti", "Arada", "Bole", "Gullele",
  "Kirkos", "Kolfe Keranio", "Lemi Kura", "Lideta", "Nifas Silk-Lafto", "Yeka"
];

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
  onSave: (patient: Omit<Patient, "id"> & { id?: string }) => void;
}

const initialFormState = {
  name: "",
  age: 0,
  gender: "Male",
  phone: "",
  address: "",
  email: "",
  blood_group: "",
  lastVisit: new Date().toISOString().split("T")[0],
  status: "Active",
  insurance: "",
  region: "",
  subcity: "",
  woreda: "",
  house_number: "",
};

export function PatientFormDialog({ open, onOpenChange, patient, onSave }: PatientFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        phone: patient.phone,
        address: patient.address || "",
        email: patient.email || "",
        blood_group: patient.blood_group || "",
        lastVisit: patient.lastVisit,
        status: patient.status,
        insurance: patient.insurance || "",
        region: patient.region || "",
        subcity: patient.subcity || "",
        woreda: patient.woreda || "",
        house_number: patient.house_number || "",
      });
    } else {
      setFormData(initialFormState);
    }
  }, [patient, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(patient ? { ...formData, id: patient.id } : formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{patient ? "Edit Patient" : "Add New Patient"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Personal Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min={0}
                  max={150}
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  maxLength={20}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blood_group">Blood Group</Label>
                <Select value={formData.blood_group} onValueChange={(value) => setFormData({ ...formData, blood_group: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Status & Last Visit Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Discharged">Discharged</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastVisit">Last Visit</Label>
                <Input
                  id="lastVisit"
                  type="date"
                  value={formData.lastVisit}
                  onChange={(e) => setFormData({ ...formData, lastVisit: e.target.value })}
                />
              </div>
            </div>

            {/* Insurance Section */}
            <div className="space-y-4 border-t pt-4 mt-2">
              <h4 className="font-medium text-sm text-muted-foreground">Insurance Information</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="insurance_provider">Insurance Provider</Label>
                  <Input
                    id="insurance_provider"
                    placeholder="Company Name"
                    value={formData.insurance}
                    onChange={(e) => setFormData({ ...formData, insurance: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="policy_number">Policy Number</Label>
                  <Input id="policy_number" placeholder="Unique Policy #" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="member_id">Member ID</Label>
                  <Input id="member_id" placeholder="Member / Insurance ID" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="group_number">Group Number</Label>
                  <Input id="group_number" placeholder="If Corporate" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan_type">Plan Type</Label>
                  <Input id="plan_type" placeholder="Gold, Silver, etc" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="policy_start">Policy Start Date</Label>
                  <Input id="policy_start" type="date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="policy_expiry">Policy Expiry Date</Label>
                  <Input id="policy_expiry" type="date" />
                </div>
              </div>

              <h5 className="font-medium text-xs text-muted-foreground mt-2">Coverage & Financials</h5>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="coverage_percent">Coverage %</Label>
                  <Input id="coverage_percent" type="number" placeholder="80" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deductible">Deductible</Label>
                  <Input id="deductible" type="number" placeholder="Amount" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="copay">Co-pay</Label>
                  <Input id="copay" type="number" placeholder="Amount or %" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_limit">Max Limit</Label>
                  <Input id="max_limit" type="number" placeholder="Total Coverage" />
                </div>
              </div>
            </div>

            {/* Address Section */}
            <div className="space-y-4 border-t pt-4 mt-2">
              <h4 className="font-medium text-sm text-muted-foreground">Address Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="region">Region</Label>
                  <Select
                    value={formData.region}
                    onValueChange={(value) => setFormData({
                      ...formData,
                      region: value,
                      subcity: value === 'Addis Ababa' ? '' : formData.subcity
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Region" />
                    </SelectTrigger>
                    <SelectContent>
                      {REGIONS.map((region) => (
                        <SelectItem key={region} value={region}>{region}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subcity">{formData.region === 'Addis Ababa' ? 'Subcity' : 'Zone/Subcity'}</Label>
                  {formData.region === 'Addis Ababa' ? (
                    <Select
                      value={formData.subcity}
                      onValueChange={(value) => setFormData({ ...formData, subcity: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Subcity" />
                      </SelectTrigger>
                      <SelectContent>
                        {ADDIS_ABABA_SUBCITIES.map((subcity) => (
                          <SelectItem key={subcity} value={subcity}>{subcity}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id="subcity"
                      value={formData.subcity}
                      onChange={(e) => setFormData({ ...formData, subcity: e.target.value })}
                      placeholder="Enter Zone or Subcity"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="woreda">Woreda</Label>
                  <Input
                    id="woreda"
                    value={formData.woreda}
                    onChange={(e) => setFormData({ ...formData, woreda: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="house_number">House Number</Label>
                  <Input
                    id="house_number"
                    value={formData.house_number}
                    onChange={(e) => setFormData({ ...formData, house_number: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-3">
                  <Label htmlFor="address">Full Address / Street</Label>
                  <Input
                    id="address"
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{patient ? "Update" : "Add"} Patient</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
