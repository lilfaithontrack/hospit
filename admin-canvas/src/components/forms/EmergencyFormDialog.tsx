import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface EmergencyCase {
  id: string;
  caseId: string;
  patientId?: string;
  patientName: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  arrivalTime: string;
  arrivalMode: "Walk-in" | "Ambulance" | "Police" | "Referred";
  chiefComplaint: string;
  triageLevel: "Critical" | "Emergency" | "Urgent" | "Less Urgent" | "Non-Urgent";
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    respiratoryRate: number;
    temperature: number;
    oxygenSaturation: number;
  };
  location: string;
  assignedDoctor?: string;
  assignedNurse?: string;
  status: "Waiting" | "Under Treatment" | "Admitted" | "Discharged" | "Transferred";
  notes?: string;
}

interface EmergencyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emergencyCase?: EmergencyCase | null;
  onSave: (data: Partial<EmergencyCase>) => void;
}

type Gender = "Male" | "Female" | "Other";
type ArrivalMode = "Walk-in" | "Ambulance" | "Police" | "Referred";
type TriageLevel = "Critical" | "Emergency" | "Urgent" | "Less Urgent" | "Non-Urgent";
type EmergencyStatus = "Waiting" | "Under Treatment" | "Admitted" | "Discharged" | "Transferred";

const initialFormState: {
  patientName: string; age: string; gender: Gender; phone: string; arrivalMode: ArrivalMode;
  chiefComplaint: string; triageLevel: TriageLevel; bloodPressure: string; heartRate: string;
  respiratoryRate: string; temperature: string; oxygenSaturation: string; location: string;
  assignedDoctor: string; assignedNurse: string; status: EmergencyStatus; notes: string;
} = {
  patientName: "", age: "", gender: "Male", phone: "", arrivalMode: "Walk-in",
  chiefComplaint: "", triageLevel: "Urgent", bloodPressure: "", heartRate: "",
  respiratoryRate: "", temperature: "", oxygenSaturation: "", location: "ER Bay 1",
  assignedDoctor: "", assignedNurse: "", status: "Waiting", notes: "",
};

export function EmergencyFormDialog({
  open,
  onOpenChange,
  emergencyCase,
  onSave,
}: EmergencyFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (emergencyCase) {
      setFormData({
        patientName: emergencyCase.patientName,
        age: String(emergencyCase.age),
        gender: emergencyCase.gender,
        phone: emergencyCase.phone,
        arrivalMode: emergencyCase.arrivalMode,
        chiefComplaint: emergencyCase.chiefComplaint,
        triageLevel: emergencyCase.triageLevel,
        bloodPressure: emergencyCase.vitalSigns.bloodPressure,
        heartRate: String(emergencyCase.vitalSigns.heartRate),
        respiratoryRate: String(emergencyCase.vitalSigns.respiratoryRate),
        temperature: String(emergencyCase.vitalSigns.temperature),
        oxygenSaturation: String(emergencyCase.vitalSigns.oxygenSaturation),
        location: emergencyCase.location,
        assignedDoctor: emergencyCase.assignedDoctor || "",
        assignedNurse: emergencyCase.assignedNurse || "",
        status: emergencyCase.status,
        notes: emergencyCase.notes || "",
      });
    } else {
      setFormData(initialFormState);
    }
  }, [emergencyCase, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const caseData: Partial<EmergencyCase> = {
      patientName: formData.patientName,
      age: parseInt(formData.age),
      gender: formData.gender,
      phone: formData.phone,
      arrivalMode: formData.arrivalMode,
      chiefComplaint: formData.chiefComplaint,
      triageLevel: formData.triageLevel,
      vitalSigns: {
        bloodPressure: formData.bloodPressure,
        heartRate: parseInt(formData.heartRate) || 0,
        respiratoryRate: parseInt(formData.respiratoryRate) || 0,
        temperature: parseFloat(formData.temperature) || 0,
        oxygenSaturation: parseInt(formData.oxygenSaturation) || 0,
      },
      location: formData.location,
      assignedDoctor: formData.assignedDoctor || undefined,
      assignedNurse: formData.assignedNurse || undefined,
      status: formData.status,
      notes: formData.notes || undefined,
    };
    onSave(caseData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {emergencyCase ? "Edit Emergency Case" : "New Emergency Case"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="patientName">Patient Name *</Label>
              <Input
                id="patientName"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value: "Male" | "Female" | "Other") => setFormData({ ...formData, gender: value })}
                >
                  <SelectTrigger id="gender">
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="arrivalMode">Arrival Mode</Label>
              <Select
                value={formData.arrivalMode}
                onValueChange={(value: "Walk-in" | "Ambulance" | "Police" | "Referred") => setFormData({ ...formData, arrivalMode: value })}
              >
                <SelectTrigger id="arrivalMode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Walk-in">Walk-in</SelectItem>
                  <SelectItem value="Ambulance">Ambulance</SelectItem>
                  <SelectItem value="Police">Police</SelectItem>
                  <SelectItem value="Referred">Referred</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Chief Complaint & Triage */}
          <div className="space-y-2">
            <Label htmlFor="chiefComplaint">Chief Complaint *</Label>
            <Textarea
              id="chiefComplaint"
              value={formData.chiefComplaint}
              onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="triageLevel">Triage Level *</Label>
              <Select
                value={formData.triageLevel}
                onValueChange={(value: "Critical" | "Emergency" | "Urgent" | "Less Urgent" | "Non-Urgent") => setFormData({ ...formData, triageLevel: value })}
              >
                <SelectTrigger id="triageLevel">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Critical">Critical (Immediate)</SelectItem>
                  <SelectItem value="Emergency">Emergency (&lt;10 min)</SelectItem>
                  <SelectItem value="Urgent">Urgent (&lt;30 min)</SelectItem>
                  <SelectItem value="Less Urgent">Less Urgent (&lt;60 min)</SelectItem>
                  <SelectItem value="Non-Urgent">Non-Urgent (&lt;120 min)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select
                value={formData.location}
                onValueChange={(value) => setFormData({ ...formData, location: value })}
              >
                <SelectTrigger id="location">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ER Bay 1">ER Bay 1</SelectItem>
                  <SelectItem value="ER Bay 2">ER Bay 2</SelectItem>
                  <SelectItem value="ER Bay 3">ER Bay 3</SelectItem>
                  <SelectItem value="Trauma Bay 1">Trauma Bay 1</SelectItem>
                  <SelectItem value="Trauma Bay 2">Trauma Bay 2</SelectItem>
                  <SelectItem value="Observation 1">Observation 1</SelectItem>
                  <SelectItem value="Observation 2">Observation 2</SelectItem>
                  <SelectItem value="Waiting Area">Waiting Area</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Vital Signs */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Vital Signs</Label>
            <div className="grid grid-cols-5 gap-2">
              <div className="space-y-1">
                <Label htmlFor="bloodPressure" className="text-xs">BP (mmHg)</Label>
                <Input
                  id="bloodPressure"
                  placeholder="120/80"
                  value={formData.bloodPressure}
                  onChange={(e) => setFormData({ ...formData, bloodPressure: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="heartRate" className="text-xs">HR (bpm)</Label>
                <Input
                  id="heartRate"
                  type="number"
                  placeholder="80"
                  value={formData.heartRate}
                  onChange={(e) => setFormData({ ...formData, heartRate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="respiratoryRate" className="text-xs">RR (/min)</Label>
                <Input
                  id="respiratoryRate"
                  type="number"
                  placeholder="16"
                  value={formData.respiratoryRate}
                  onChange={(e) => setFormData({ ...formData, respiratoryRate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="temperature" className="text-xs">Temp (°F)</Label>
                <Input
                  id="temperature"
                  type="number"
                  step="0.1"
                  placeholder="98.6"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="oxygenSaturation" className="text-xs">SpO2 (%)</Label>
                <Input
                  id="oxygenSaturation"
                  type="number"
                  placeholder="98"
                  value={formData.oxygenSaturation}
                  onChange={(e) => setFormData({ ...formData, oxygenSaturation: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Assignment */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assignedDoctor">Assigned Doctor</Label>
              <Input
                id="assignedDoctor"
                value={formData.assignedDoctor}
                onChange={(e) => setFormData({ ...formData, assignedDoctor: e.target.value })}
                placeholder="Dr. "
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="assignedNurse">Assigned Nurse</Label>
              <Input
                id="assignedNurse"
                value={formData.assignedNurse}
                onChange={(e) => setFormData({ ...formData, assignedNurse: e.target.value })}
              />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value: "Waiting" | "Under Treatment" | "Admitted" | "Discharged" | "Transferred") => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Waiting">Waiting</SelectItem>
                <SelectItem value="Under Treatment">Under Treatment</SelectItem>
                <SelectItem value="Admitted">Admitted</SelectItem>
                <SelectItem value="Discharged">Discharged</SelectItem>
                <SelectItem value="Transferred">Transferred</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="gradient-primary text-primary-foreground">
              {emergencyCase ? "Update Case" : "Register Case"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
