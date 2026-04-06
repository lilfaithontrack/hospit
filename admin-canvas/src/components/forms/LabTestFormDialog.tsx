import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface LabTest {
  id: string;
  patient: string;
  testType: string;
  orderedBy: string;
  orderDate: string;
  status: string;
  results: string;
  priority: string;
}

interface LabTestFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  test?: LabTest | null;
  onSave: (test: Omit<LabTest, "id"> & { id?: string }) => void;
}

const testTypes = ["Blood Test - CBC", "MRI Brain Scan", "X-Ray Chest", "Urine Analysis", "ECG", "CT Scan", "Ultrasound"];

const initialFormState = {
  patient: "",
  testType: "Blood Test - CBC",
  orderedBy: "",
  orderDate: new Date().toISOString().split("T")[0],
  status: "Pending",
  results: "Pending",
  priority: "Normal",
};

export function LabTestFormDialog({ open, onOpenChange, test, onSave }: LabTestFormDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (test) {
      setFormData({
        patient: test.patient,
        testType: test.testType,
        orderedBy: test.orderedBy,
        orderDate: test.orderDate,
        status: test.status,
        results: test.results,
        priority: test.priority,
      });
    } else {
      setFormData(initialFormState);
    }
  }, [test, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(test ? { ...formData, id: test.id } : formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{test ? "Edit Lab Test" : "Order New Test"}</DialogTitle>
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
                <Label htmlFor="orderedBy">Ordered By</Label>
                <Input
                  id="orderedBy"
                  value={formData.orderedBy}
                  onChange={(e) => setFormData({ ...formData, orderedBy: e.target.value })}
                  placeholder="Dr. Smith"
                  required
                  maxLength={100}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="testType">Test Type</Label>
                <Select value={formData.testType} onValueChange={(value) => setFormData({ ...formData, testType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {testTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Sample Collected">Sample Collected</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="results">Results</Label>
                <Select value={formData.results} onValueChange={(value) => setFormData({ ...formData, results: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Abnormal">Abnormal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="orderDate">Order Date</Label>
              <Input
                id="orderDate"
                type="date"
                value={formData.orderDate}
                onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{test ? "Update" : "Order"} Test</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
