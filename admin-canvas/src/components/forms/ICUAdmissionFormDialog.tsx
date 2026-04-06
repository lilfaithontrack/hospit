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
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ICUPatient {
  id: string;
  bedNumber: string;
  patientId: string;
  patientName: string;
  age: number;
  admissionDate: string;
  diagnosis: string;
  attendingPhysician: string;
  vitalSigns: {
    bloodPressure: string;
    heartRate: number;
    respiratoryRate: number;
    temperature: number;
    oxygenSaturation: number;
  };
  ventilator: boolean;
  sedation: boolean;
  medications: string[];
  status: "Stable" | "Critical" | "Improving" | "Deteriorating";
  notes?: string;
}

interface ICUAdmissionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: ICUPatient | null;
  onSave: (data: Partial<ICUPatient>) => void;
}

type ICUStatus = "Stable" | "Critical" | "Improving" | "Deteriorating";

const initialFormState: {
  bedNumber: string; patientName: string; age: string; admissionDate: string; diagnosis: string;
  attendingPhysician: string; bloodPressure: string; heartRate: string; respiratoryRate: string;
  temperature: string; oxygenSaturation: string; ventilator: boolean; sedation: boolean;
  medications: string; status: ICUStatus; notes: string;
} = {
  bedNumber: "", patientName: "", age: "", admissionDate: new Date().toISOString().split("T")[0],
  diagnosis: "", attendingPhysician: "", bloodPressure: "", heartRate: "", respiratoryRate: "",
  temperature: "", oxygenSaturation: "", ventilator: false, sedation: false, medications: "",
  status: "Critical", notes: "",
};

export function ICUAdmissionFormDialog({
  open,
  onOpenChange,
  patient,
  onSave,
}: ICUAdmissionFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (patient) {
      setFormData({
        bedNumber: patient.bedNumber,
        patientName: patient.patientName,
        age: String(patient.age),
        admissionDate: patient.admissionDate,
        diagnosis: patient.diagnosis,
        attendingPhysician: patient.attendingPhysician,
        bloodPressure: patient.vitalSigns.bloodPressure,
        heartRate: String(patient.vitalSigns.heartRate),
        respiratoryRate: String(patient.vitalSigns.respiratoryRate),
        temperature: String(patient.vitalSigns.temperature),
        oxygenSaturation: String(patient.vitalSigns.oxygenSaturation),
        ventilator: patient.ventilator,
        sedation: patient.sedation,
        medications: patient.medications.join(", "),
        status: patient.status,
        notes: patient.notes || "",
      });
    } else {
      setFormData(initialFormState);
    }
  }, [patient, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patientData: Partial<ICUPatient> = {
      bedNumber: formData.bedNumber,
      patientName: formData.patientName,
      age: parseInt(formData.age),
      admissionDate: formData.admissionDate,
      diagnosis: formData.diagnosis,
      attendingPhysician: formData.attendingPhysician,
      vitalSigns: {
        bloodPressure: formData.bloodPressure,
        heartRate: parseInt(formData.heartRate) || 0,
        respiratoryRate: parseInt(formData.respiratoryRate) || 0,
        temperature: parseFloat(formData.temperature) || 0,
        oxygenSaturation: parseInt(formData.oxygenSaturation) || 0,
      },
      ventilator: formData.ventilator,
      sedation: formData.sedation,
      medications: formData.medications.split(",").map((m) => m.trim()).filter(Boolean),
      status: formData.status,
      notes: formData.notes || undefined,
    };
    onSave(patientData);
    onOpenChange(false);
  };

  const icuBeds = [
    "ICU-01", "ICU-02", "ICU-03", "ICU-04", "ICU-05",
    "ICU-06", "ICU-07", "ICU-08", "ICU-09", "ICU-10",
    "CCU-01", "CCU-02", "CCU-03", "CCU-04",
    "NICU-01", "NICU-02", "NICU-03",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {patient ? "Update ICU Patient" : "Admit Patient to ICU"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Bed & Patient Info */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bedNumber">ICU Bed *</Label>
              <Select
                value={formData.bedNumber}
                onValueChange={(value) => setFormData({ ...formData, bedNumber: value })}
              >
                <SelectTrigger id="bedNumber">
                  <SelectValue placeholder="Select bed" />
                </SelectTrigger>
                <SelectContent>
                  {icuBeds.map((bed) => (
                    <SelectItem key={bed} value={bed}>{bed}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="patientName">Patient Name *</Label>
              <Input
                id="patientName"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                required
              />
            </div>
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
          </div>

          {/* Admission Date & Attending */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="admissionDate">Admission Date *</Label>
              <Input
                id="admissionDate"
                type="date"
                value={formData.admissionDate}
                onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attendingPhysician">Attending Physician *</Label>
              <Input
                id="attendingPhysician"
                value={formData.attendingPhysician}
                onChange={(e) => setFormData({ ...formData, attendingPhysician: e.target.value })}
                placeholder="Dr. "
                required
              />
            </div>
          </div>

          {/* Diagnosis */}
          <div className="space-y-2">
            <Label htmlFor="diagnosis">Diagnosis *</Label>
            <Textarea
              id="diagnosis"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              placeholder="Primary diagnosis and reason for ICU admission"
              required
            />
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

          {/* Support Systems */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <Label htmlFor="ventilator" className="font-medium">Mechanical Ventilation</Label>
                <p className="text-xs text-muted-foreground">Patient on ventilator support</p>
              </div>
              <Switch
                id="ventilator"
                checked={formData.ventilator}
                onCheckedChange={(checked) => setFormData({ ...formData, ventilator: checked })}
              />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <Label htmlFor="sedation" className="font-medium">Sedation</Label>
                <p className="text-xs text-muted-foreground">Patient under sedation</p>
              </div>
              <Switch
                id="sedation"
                checked={formData.sedation}
                onCheckedChange={(checked) => setFormData({ ...formData, sedation: checked })}
              />
            </div>
          </div>

          {/* Medications */}
          <div className="space-y-2">
            <Label htmlFor="medications">Current Medications</Label>
            <Textarea
              id="medications"
              value={formData.medications}
              onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
              placeholder="Enter medications separated by commas (e.g., Propofol, Fentanyl, Norepinephrine)"
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Patient Status *</Label>
            <Select
              value={formData.status}
              onValueChange={(value: "Stable" | "Critical" | "Improving" | "Deteriorating") => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="Stable">Stable</SelectItem>
                <SelectItem value="Improving">Improving</SelectItem>
                <SelectItem value="Deteriorating">Deteriorating</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Clinical Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional clinical notes..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="gradient-primary text-primary-foreground">
              {patient ? "Update Patient" : "Admit to ICU"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
