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

import type { Surgery } from "@/data/mockData";
export type { Surgery };

interface SurgeryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  surgery?: Surgery | null;
  onSave: (data: Partial<Surgery>) => void;
}

type SurgeryPriority = "Emergency" | "Urgent" | "Elective";
type SurgeryStatus = "Scheduled" | "Pre-Op" | "In Progress" | "Post-Op" | "Completed" | "Cancelled";

const initialFormState: {
  patientName: string; surgeryType: string; surgeonName: string; anesthesiologist: string;
  operatingRoom: string; scheduledDate: string; scheduledTime: string; estimatedDuration: string;
  priority: SurgeryPriority; status: SurgeryStatus; preOpNotes: string; postOpNotes: string; complications: string;
} = {
  patientName: "", surgeryType: "", surgeonName: "", anesthesiologist: "",
  operatingRoom: "OR-1", scheduledDate: "", scheduledTime: "", estimatedDuration: "120",
  priority: "Elective", status: "Scheduled", preOpNotes: "", postOpNotes: "", complications: "",
};

export function SurgeryFormDialog({
  open,
  onOpenChange,
  surgery,
  onSave,
}: SurgeryFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (surgery) {
      setFormData({
        patientName: surgery.patientName,
        surgeryType: surgery.surgeryType,
        surgeonName: surgery.surgeonName,
        anesthesiologist: surgery.anesthesiologist,
        operatingRoom: surgery.operatingRoom,
        scheduledDate: surgery.scheduledDate,
        scheduledTime: surgery.scheduledTime,
        estimatedDuration: String(surgery.estimatedDuration),
        priority: surgery.priority,
        status: surgery.status,
        preOpNotes: surgery.preOpNotes || "",
        postOpNotes: surgery.postOpNotes || "",
        complications: surgery.complications || "",
      });
    } else {
      setFormData(initialFormState);
    }
  }, [surgery, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const surgeryData: Partial<Surgery> = {
      patientName: formData.patientName,
      surgeryType: formData.surgeryType,
      surgeonName: formData.surgeonName,
      anesthesiologist: formData.anesthesiologist,
      operatingRoom: formData.operatingRoom,
      scheduledDate: formData.scheduledDate,
      scheduledTime: formData.scheduledTime,
      estimatedDuration: parseInt(formData.estimatedDuration),
      priority: formData.priority,
      status: formData.status,
      preOpNotes: formData.preOpNotes || undefined,
      postOpNotes: formData.postOpNotes || undefined,
      complications: formData.complications || undefined,
    };
    onSave(surgeryData);
    onOpenChange(false);
  };

  const surgeryTypes = [
    "Coronary Artery Bypass Graft (CABG)",
    "Total Knee Replacement",
    "Total Hip Replacement",
    "Appendectomy",
    "Cholecystectomy",
    "Hernia Repair",
    "Cesarean Section",
    "Hysterectomy",
    "Mastectomy",
    "Spinal Fusion",
    "Craniotomy",
    "Cardiac Catheterization",
    "Angioplasty",
    "Pacemaker Implant",
    "Laparoscopic Surgery",
    "Other",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {surgery ? "Edit Surgery" : "Schedule New Surgery"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Patient & Surgery Type */}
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
              <Label htmlFor="surgeryType">Surgery Type *</Label>
              <Select
                value={formData.surgeryType}
                onValueChange={(value) => setFormData({ ...formData, surgeryType: value })}
              >
                <SelectTrigger id="surgeryType">
                  <SelectValue placeholder="Select surgery type" />
                </SelectTrigger>
                <SelectContent>
                  {surgeryTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Surgeon & Anesthesiologist */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="surgeonName">Lead Surgeon *</Label>
              <Input
                id="surgeonName"
                value={formData.surgeonName}
                onChange={(e) => setFormData({ ...formData, surgeonName: e.target.value })}
                placeholder="Dr. "
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="anesthesiologist">Anesthesiologist *</Label>
              <Input
                id="anesthesiologist"
                value={formData.anesthesiologist}
                onChange={(e) => setFormData({ ...formData, anesthesiologist: e.target.value })}
                placeholder="Dr. "
                required
              />
            </div>
          </div>

          {/* OR, Date, Time */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="operatingRoom">Operating Room *</Label>
              <Select
                value={formData.operatingRoom}
                onValueChange={(value) => setFormData({ ...formData, operatingRoom: value })}
              >
                <SelectTrigger id="operatingRoom">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OR-1">OR-1</SelectItem>
                  <SelectItem value="OR-2">OR-2</SelectItem>
                  <SelectItem value="OR-3">OR-3</SelectItem>
                  <SelectItem value="OR-4">OR-4</SelectItem>
                  <SelectItem value="OR-5">OR-5</SelectItem>
                  <SelectItem value="Cardiac OR">Cardiac OR</SelectItem>
                  <SelectItem value="Neuro OR">Neuro OR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="scheduledDate">Date *</Label>
              <Input
                id="scheduledDate"
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scheduledTime">Time *</Label>
              <Input
                id="scheduledTime"
                type="time"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Duration, Priority, Status */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="estimatedDuration">Duration (min) *</Label>
              <Input
                id="estimatedDuration"
                type="number"
                value={formData.estimatedDuration}
                onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority *</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: "Emergency" | "Urgent" | "Elective") => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                  <SelectItem value="Elective">Elective</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: "Scheduled" | "Pre-Op" | "In Progress" | "Post-Op" | "Completed" | "Cancelled") => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Pre-Op">Pre-Op</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Post-Op">Post-Op</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Pre-Op Notes */}
          <div className="space-y-2">
            <Label htmlFor="preOpNotes">Pre-Op Notes</Label>
            <Textarea
              id="preOpNotes"
              value={formData.preOpNotes}
              onChange={(e) => setFormData({ ...formData, preOpNotes: e.target.value })}
              placeholder="Pre-operative assessment notes..."
            />
          </div>

          {/* Post-Op Notes (for editing) */}
          {surgery && (
            <>
              <div className="space-y-2">
                <Label htmlFor="postOpNotes">Post-Op Notes</Label>
                <Textarea
                  id="postOpNotes"
                  value={formData.postOpNotes}
                  onChange={(e) => setFormData({ ...formData, postOpNotes: e.target.value })}
                  placeholder="Post-operative notes..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="complications">Complications</Label>
                <Textarea
                  id="complications"
                  value={formData.complications}
                  onChange={(e) => setFormData({ ...formData, complications: e.target.value })}
                  placeholder="Any complications during or after surgery..."
                />
              </div>
            </>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="gradient-primary text-primary-foreground">
              {surgery ? "Update Surgery" : "Schedule Surgery"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
