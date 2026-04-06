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

import type { RadiologyOrder } from "@/data/mockData";
export type { RadiologyOrder };

interface RadiologyOrderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order?: RadiologyOrder | null;
  onSave: (data: Partial<RadiologyOrder>) => void;
}

// Comprehensive imaging modalities and their subtypes
const imagingModalities = {
  "X-Ray": {
    subtypes: ["Plain Film", "Portable", "Fluoroscopy", "Intravenous Pyelogram (IVP)"],
    bodyParts: ["Chest", "Abdomen", "Spine - Cervical", "Spine - Thoracic", "Spine - Lumbar", "Skull", "Pelvis", "Hip", "Knee", "Ankle", "Foot", "Shoulder", "Elbow", "Wrist", "Hand", "Ribs", "Clavicle"],
  },
  "CT Scan": {
    subtypes: ["Non-Contrast", "With Contrast", "CT Angiography (CTA)", "CT Perfusion", "High Resolution CT (HRCT)", "Low Dose CT", "CT Enterography", "CT Urography", "CT Colonography"],
    bodyParts: ["Head", "Neck", "Chest", "Abdomen", "Pelvis", "Abdomen/Pelvis", "Spine - Cervical", "Spine - Thoracic", "Spine - Lumbar", "Extremity", "Cardiac", "Pulmonary Angiogram", "Coronary Arteries"],
  },
  "MRI": {
    subtypes: ["Non-Contrast", "With Contrast", "MR Angiography (MRA)", "MR Venography (MRV)", "Diffusion Weighted (DWI)", "Functional MRI (fMRI)", "MR Spectroscopy", "MR Enterography", "Cardiac MRI", "Breast MRI"],
    bodyParts: ["Brain", "Brain/IAC", "Orbits", "Face/Sinuses", "Neck", "Cervical Spine", "Thoracic Spine", "Lumbar Spine", "Chest", "Cardiac", "Breast", "Abdomen", "Pelvis", "MRCP", "Hip", "Knee", "Ankle", "Foot", "Shoulder", "Elbow", "Wrist", "Hand", "Brachial Plexus"],
  },
  "Ultrasound": {
    subtypes: ["Diagnostic", "Doppler", "Color Doppler", "Power Doppler", "Elastography", "Contrast-Enhanced (CEUS)", "3D/4D Ultrasound", "Endoscopic Ultrasound (EUS)", "Transvaginal", "Transrectal"],
    bodyParts: ["Abdomen Complete", "Abdomen Limited", "Pelvis", "Thyroid", "Breast", "Testicles/Scrotum", "Renal", "Liver", "Gallbladder", "Pancreas", "Spleen", "Carotid", "Venous Doppler - Lower Extremity", "Venous Doppler - Upper Extremity", "Arterial Doppler - Lower Extremity", "Arterial Doppler - Upper Extremity", "Echocardiogram", "OB First Trimester", "OB Second Trimester", "OB Third Trimester", "Soft Tissue"],
  },
  "PET Scan": {
    subtypes: ["PET/CT", "PET/MRI", "FDG-PET", "Amyloid PET", "Cardiac PET", "PSMA PET", "Gallium-68 PET"],
    bodyParts: ["Whole Body", "Brain", "Cardiac", "Limited/Regional"],
  },
  "Mammogram": {
    subtypes: ["Screening", "Diagnostic", "3D Tomosynthesis", "With CAD", "Spot Compression", "Magnification Views"],
    bodyParts: ["Bilateral", "Left", "Right"],
  },
  "Fluoroscopy": {
    subtypes: ["Upper GI Series", "Small Bowel Follow Through", "Barium Enema", "Barium Swallow", "Esophagram", "Cystogram", "Voiding Cystourethrogram (VCUG)", "Hysterosalpingogram (HSG)", "Arthrogram"],
    bodyParts: ["Esophagus", "Stomach", "Small Bowel", "Colon", "Bladder", "Uterus/Fallopian Tubes", "Joint - Hip", "Joint - Knee", "Joint - Shoulder", "Joint - Wrist"],
  },
  "Angiography": {
    subtypes: ["Diagnostic", "Interventional", "Cerebral", "Coronary", "Peripheral", "Pulmonary", "Renal"],
    bodyParts: ["Cerebral", "Carotid", "Aorta", "Coronary", "Pulmonary", "Renal", "Mesenteric", "Iliac", "Femoral", "Popliteal", "Upper Extremity", "Lower Extremity"],
  },
  "Nuclear Medicine": {
    subtypes: ["Bone Scan", "Thyroid Scan", "Parathyroid Scan", "HIDA Scan", "Lung Perfusion/Ventilation", "Renal Scan", "MUGA Scan", "Myocardial Perfusion", "Gastric Emptying", "Bleeding Scan", "Octreotide Scan"],
    bodyParts: ["Whole Body", "Limited/Regional", "Thyroid", "Parathyroid", "Liver/Gallbladder", "Lungs", "Kidneys", "Heart", "Stomach", "GI Tract", "Bones"],
  },
  "DEXA": {
    subtypes: ["Bone Density", "Body Composition", "Vertebral Fracture Assessment"],
    bodyParts: ["Spine", "Hip", "Forearm", "Whole Body"],
  },
};

type Laterality = "Left" | "Right" | "Bilateral" | "N/A";
type RadiologyPriority = "Routine" | "Urgent" | "STAT";
type RadiologyStatus = "Ordered" | "Scheduled" | "In Progress" | "Completed" | "Reported";

const initialFormState: {
  patientName: string; orderingPhysician: string; imagingType: string; imagingSubtype: string;
  bodyPart: string; laterality: Laterality; contrast: boolean; priority: RadiologyPriority;
  scheduledDate: string; scheduledTime: string; status: RadiologyStatus; technician: string;
  radiologist: string; clinicalHistory: string; findings: string; impression: string;
} = {
  patientName: "", orderingPhysician: "", imagingType: "", imagingSubtype: "", bodyPart: "",
  laterality: "N/A", contrast: false, priority: "Routine", scheduledDate: "", scheduledTime: "",
  status: "Ordered", technician: "", radiologist: "", clinicalHistory: "", findings: "", impression: "",
};

export function RadiologyOrderFormDialog({
  open,
  onOpenChange,
  order,
  onSave,
}: RadiologyOrderFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);
  const [availableSubtypes, setAvailableSubtypes] = useState<string[]>([]);
  const [availableBodyParts, setAvailableBodyParts] = useState<string[]>([]);

  useEffect(() => {
    if (order) {
      setFormData({
        patientName: order.patientName,
        orderingPhysician: order.orderingPhysician,
        imagingType: order.imagingType,
        imagingSubtype: order.imagingSubtype || "",
        bodyPart: order.bodyPart,
        laterality: order.laterality || "N/A",
        contrast: order.contrast || false,
        priority: order.priority,
        scheduledDate: order.scheduledDate,
        scheduledTime: order.scheduledTime,
        status: order.status,
        technician: order.technician || "",
        radiologist: order.radiologist || "",
        clinicalHistory: order.clinicalHistory || "",
        findings: order.findings || "",
        impression: order.impression || "",
      });
      // Set available options based on imaging type
      if (order.imagingType && imagingModalities[order.imagingType as keyof typeof imagingModalities]) {
        const modality = imagingModalities[order.imagingType as keyof typeof imagingModalities];
        setAvailableSubtypes(modality.subtypes);
        setAvailableBodyParts(modality.bodyParts);
      }
    } else {
      setFormData(initialFormState);
      setAvailableSubtypes([]);
      setAvailableBodyParts([]);
    }
  }, [order, open]);

  const handleImagingTypeChange = (value: string) => {
    const modality = imagingModalities[value as keyof typeof imagingModalities];
    setFormData({ ...formData, imagingType: value, imagingSubtype: "", bodyPart: "" });
    if (modality) {
      setAvailableSubtypes(modality.subtypes);
      setAvailableBodyParts(modality.bodyParts);
    } else {
      setAvailableSubtypes([]);
      setAvailableBodyParts([]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const orderData: Partial<RadiologyOrder> = {
      patientName: formData.patientName,
      orderingPhysician: formData.orderingPhysician,
      imagingType: formData.imagingType as RadiologyOrder["imagingType"],
      imagingSubtype: formData.imagingSubtype || undefined,
      bodyPart: formData.bodyPart,
      laterality: formData.laterality !== "N/A" ? formData.laterality : undefined,
      contrast: formData.contrast,
      priority: formData.priority,
      scheduledDate: formData.scheduledDate,
      scheduledTime: formData.scheduledTime,
      status: formData.status,
      technician: formData.technician || undefined,
      radiologist: formData.radiologist || undefined,
      clinicalHistory: formData.clinicalHistory || undefined,
      findings: formData.findings || undefined,
      impression: formData.impression || undefined,
    };
    onSave(orderData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {order ? "Edit Radiology Order" : "New Radiology Order"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Patient & Ordering Physician */}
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
            <div className="space-y-2">
              <Label htmlFor="orderingPhysician">Ordering Physician *</Label>
              <Input
                id="orderingPhysician"
                value={formData.orderingPhysician}
                onChange={(e) => setFormData({ ...formData, orderingPhysician: e.target.value })}
                placeholder="Dr. "
                required
              />
            </div>
          </div>

          {/* Imaging Type & Subtype */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="imagingType">Imaging Modality *</Label>
              <Select
                value={formData.imagingType}
                onValueChange={handleImagingTypeChange}
              >
                <SelectTrigger id="imagingType">
                  <SelectValue placeholder="Select imaging type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(imagingModalities).map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="imagingSubtype">Exam Subtype</Label>
              <Select
                value={formData.imagingSubtype}
                onValueChange={(value) => setFormData({ ...formData, imagingSubtype: value })}
                disabled={!formData.imagingType}
              >
                <SelectTrigger id="imagingSubtype">
                  <SelectValue placeholder="Select subtype" />
                </SelectTrigger>
                <SelectContent>
                  {availableSubtypes.map((subtype) => (
                    <SelectItem key={subtype} value={subtype}>{subtype}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Body Part, Laterality, Contrast */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bodyPart">Body Part / Region *</Label>
              <Select
                value={formData.bodyPart}
                onValueChange={(value) => setFormData({ ...formData, bodyPart: value })}
                disabled={!formData.imagingType}
              >
                <SelectTrigger id="bodyPart">
                  <SelectValue placeholder="Select body part" />
                </SelectTrigger>
                <SelectContent>
                  {availableBodyParts.map((part) => (
                    <SelectItem key={part} value={part}>{part}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="laterality">Laterality</Label>
              <Select
                value={formData.laterality}
                onValueChange={(value: "Left" | "Right" | "Bilateral" | "N/A") => setFormData({ ...formData, laterality: value })}
              >
                <SelectTrigger id="laterality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="N/A">N/A</SelectItem>
                  <SelectItem value="Left">Left</SelectItem>
                  <SelectItem value="Right">Right</SelectItem>
                  <SelectItem value="Bilateral">Bilateral</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contrast">Contrast</Label>
              <Select
                value={formData.contrast ? "Yes" : "No"}
                onValueChange={(value) => setFormData({ ...formData, contrast: value === "Yes" })}
              >
                <SelectTrigger id="contrast">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="No">Without Contrast</SelectItem>
                  <SelectItem value="Yes">With Contrast</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Priority, Date, Time */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority *</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: "Routine" | "Urgent" | "STAT") => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Routine">Routine</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                  <SelectItem value="STAT">STAT (Emergency)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="scheduledDate">Scheduled Date</Label>
              <Input
                id="scheduledDate"
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scheduledTime">Scheduled Time</Label>
              <Input
                id="scheduledTime"
                type="time"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
              />
            </div>
          </div>

          {/* Status, Technician, Radiologist */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: "Ordered" | "Scheduled" | "In Progress" | "Completed" | "Reported") => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ordered">Ordered</SelectItem>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Reported">Reported</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="technician">Technician</Label>
              <Input
                id="technician"
                value={formData.technician}
                onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="radiologist">Radiologist</Label>
              <Input
                id="radiologist"
                value={formData.radiologist}
                onChange={(e) => setFormData({ ...formData, radiologist: e.target.value })}
                placeholder="Dr. "
              />
            </div>
          </div>

          {/* Clinical History */}
          <div className="space-y-2">
            <Label htmlFor="clinicalHistory">Clinical History / Indication *</Label>
            <Textarea
              id="clinicalHistory"
              value={formData.clinicalHistory}
              onChange={(e) => setFormData({ ...formData, clinicalHistory: e.target.value })}
              placeholder="Relevant clinical history and reason for examination..."
              required
            />
          </div>

          {/* Report Fields (for editing completed orders) */}
          {order && (order.status === "Completed" || order.status === "Reported") && (
            <>
              <div className="space-y-2">
                <Label htmlFor="findings">Findings</Label>
                <Textarea
                  id="findings"
                  value={formData.findings}
                  onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                  placeholder="Detailed radiological findings..."
                  className="min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="impression">Impression / Conclusion</Label>
                <Textarea
                  id="impression"
                  value={formData.impression}
                  onChange={(e) => setFormData({ ...formData, impression: e.target.value })}
                  placeholder="Summary and diagnostic impression..."
                />
              </div>
            </>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="gradient-primary text-primary-foreground">
              {order ? "Update Order" : "Place Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
