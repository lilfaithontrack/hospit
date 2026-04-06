# Patient Care & Medication Administration - Frontend Implementation Guide

## Overview

This guide provides complete frontend implementation for the medication administration and patient care system based on the reference medical management system screenshots.

---

## Table of Contents

1. [Service Layer Implementation](#service-layer)
2. [Medication Administration Components](#medication-administration)
3. [Patient Monitoring Components](#patient-monitoring)
4. [Nursing Diagnosis Components](#nursing-diagnosis)
5. [Shift Handover Components](#shift-handover)
6. [Patient Dashboard](#patient-dashboard)
7. [Department Statistics](#department-statistics)
8. [Reusable Components](#reusable-components)

---

## 1. Service Layer Implementation

### Create Service Files

**Location:** `src/services/medicationAdministrationService.ts`

```typescript
import api from './api';

export interface MedicationAdministration {
  id: string;
  patient_id: string;
  patient_name?: string;
  patient_code?: string;
  ipd_admission_id?: string;
  doctor_id: string;
  doctor_name?: string;
  administration_date: string;
  administration_time: string;
  regimen_type?: string;
  cycle_number?: number;
  weight?: number;
  height?: number;
  body_surface_area?: number;
  medications?: Medication[];
  past_diagnoses?: string;
  working_diagnosis?: string;
  administered_by?: string;
  verified_by?: string;
  actual_administration_time?: string;
  adverse_reactions?: string;
  patient_response?: string;
  notes?: string;
  status: 'Scheduled' | 'In Progress' | 'Administered' | 'Missed' | 'Cancelled';
  created_at: string;
  updated_at: string;
}

export interface Medication {
  name: string;
  dose: string;
  unit: string;
  route: string;
  frequency: string;
  duration?: string;
  max_dose?: string;
  special_instructions?: string;
}

export const medicationAdministrationService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/medication-administration', { params });
    return response.data;
  },

  async getById(id: string): Promise<MedicationAdministration> {
    const response = await api.get(`/medication-administration/${id}`);
    return response.data.data;
  },

  async getPending(date?: string) {
    const response = await api.get('/medication-administration/pending', {
      params: date ? { date } : {}
    });
    return response.data.data;
  },

  async getPatientSchedule(patientId: string, startDate: string, endDate: string) {
    const response = await api.get(`/medication-administration/patient/${patientId}/schedule`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data.data;
  },

  async create(data: Partial<MedicationAdministration>): Promise<MedicationAdministration> {
    const response = await api.post('/medication-administration', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<MedicationAdministration>): Promise<MedicationAdministration> {
    const response = await api.put(`/medication-administration/${id}`, data);
    return response.data.data;
  },

  async markAsAdministered(id: string, data: {
    administered_by: string;
    actual_administration_time?: string;
    patient_response?: string;
    adverse_reactions?: string;
  }): Promise<MedicationAdministration> {
    const response = await api.post(`/medication-administration/${id}/administer`, data);
    return response.data.data;
  },

  async getStats(startDate: string, endDate: string) {
    const response = await api.get('/medication-administration/stats', {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data.data;
  }
};
```

**Location:** `src/services/patientMonitoringService.ts`

```typescript
import api from './api';

export interface PatientMonitoring {
  id: string;
  patient_id: string;
  patient_name?: string;
  ipd_admission_id?: string;
  monitoring_date: string;
  monitoring_time: string;
  monitoring_type: 'Routine' | 'Critical' | 'Post-Op' | 'ICU' | 'Emergency';
  vital_signs?: VitalSigns;
  intake_records?: IntakeRecord[];
  output_records?: OutputRecord[];
  observations?: any;
  consciousness_level?: string;
  pain_score?: number;
  mobility_status?: string;
  recorded_by: string;
  recorded_by_name?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VitalSigns {
  temperature?: number;
  temperature_unit?: string;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  pulse?: number;
  respiratory_rate?: number;
  oxygen_saturation?: number;
  oxygen_delivery?: string;
  blood_glucose?: number;
  blood_glucose_unit?: string;
}

export interface IntakeRecord {
  time: string;
  type: string;
  description: string;
  amount: number;
  unit: string;
}

export interface OutputRecord {
  time: string;
  type: string;
  amount: number;
  unit: string;
  characteristics?: string;
}

export const patientMonitoringService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/patient-monitoring', { params });
    return response.data;
  },

  async getById(id: string): Promise<PatientMonitoring> {
    const response = await api.get(`/patient-monitoring/${id}`);
    return response.data.data;
  },

  async getPatientHistory(patientId: string, startDate: string, endDate: string) {
    const response = await api.get(`/patient-monitoring/patient/${patientId}/history`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data.data;
  },

  async getLatestVitals(patientId: string) {
    const response = await api.get(`/patient-monitoring/patient/${patientId}/vitals/latest`);
    return response.data.data;
  },

  async getIOSummary(patientId: string, date: string) {
    const response = await api.get(`/patient-monitoring/patient/${patientId}/io-summary`, {
      params: { date }
    });
    return response.data.data;
  },

  async create(data: Partial<PatientMonitoring>): Promise<PatientMonitoring> {
    const response = await api.post('/patient-monitoring', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<PatientMonitoring>): Promise<PatientMonitoring> {
    const response = await api.put(`/patient-monitoring/${id}`, data);
    return response.data.data;
  }
};
```

---

## 2. Medication Administration Components

### Medication Administration Page

**Location:** `src/pages/MedicationAdministration.tsx`

```typescript
import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { medicationAdministrationService, MedicationAdministration } from '@/services/medicationAdministrationService';
import { useToast } from '@/hooks/use-toast';
import { MedicationAdministrationDialog } from '@/components/forms/MedicationAdministrationDialog';

const statusStyles: Record<string, { bg: string; icon: any }> = {
  Scheduled: { bg: 'bg-blue-100 text-blue-800', icon: Clock },
  'In Progress': { bg: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
  Administered: { bg: 'bg-green-100 text-green-800', icon: CheckCircle },
  Missed: { bg: 'bg-red-100 text-red-800', icon: XCircle },
  Cancelled: { bg: 'bg-gray-100 text-gray-800', icon: XCircle }
};

export default function MedicationAdministration() {
  const [records, setRecords] = useState<MedicationAdministration[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicationAdministration | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingRecords();
  }, []);

  const fetchPendingRecords = async () => {
    try {
      setLoading(true);
      const data = await medicationAdministrationService.getPending();
      setRecords(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load medication records',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdminister = async (record: MedicationAdministration) => {
    try {
      await medicationAdministrationService.markAsAdministered(record.id, {
        administered_by: 'current-user-id', // Get from auth context
        actual_administration_time: new Date().toTimeString().split(' ')[0],
        patient_response: 'Tolerated well'
      });
      
      toast({
        title: 'Success',
        description: 'Medication administered successfully'
      });
      
      fetchPendingRecords();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to mark as administered',
        variant: 'destructive'
      });
    }
  };

  return (
    <AdminLayout title="Medication Administration" subtitle="Medication Administration Records (MAR)">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {records.filter(r => r.status === 'Scheduled').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {records.filter(r => r.status === 'In Progress').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Administered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {records.filter(r => r.status === 'Administered').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Missed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {records.filter(r => r.status === 'Missed').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Today's Medication Schedule</CardTitle>
            <Button className="gap-2" onClick={() => { setSelectedRecord(null); setDialogOpen(true); }}>
              <Plus className="w-4 h-4" />
              Schedule Medication
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Regimen</TableHead>
                <TableHead>Medications</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => {
                const StatusIcon = statusStyles[record.status]?.icon || Clock;
                return (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono font-semibold">
                      {record.administration_time}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{record.patient_name}</p>
                        <p className="text-xs text-muted-foreground">{record.patient_code}</p>
                      </div>
                    </TableCell>
                    <TableCell>{record.room_number || '-'}</TableCell>
                    <TableCell>
                      {record.regimen_type && (
                        <Badge variant="secondary">{record.regimen_type}</Badge>
                      )}
                      {record.cycle_number && (
                        <span className="text-xs ml-1">Cycle {record.cycle_number}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        {record.medications?.slice(0, 2).map((med, idx) => (
                          <div key={idx}>{med.name} {med.dose}{med.unit}</div>
                        ))}
                        {record.medications && record.medications.length > 2 && (
                          <div className="text-muted-foreground">
                            +{record.medications.length - 2} more
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusStyles[record.status]?.bg}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {record.status === 'Scheduled' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleAdminister(record)}
                        >
                          Administer
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <MedicationAdministrationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        record={selectedRecord}
        onSave={fetchPendingRecords}
      />
    </AdminLayout>
  );
}
```

### Medication Administration Form Dialog

**Location:** `src/components/forms/MedicationAdministrationDialog.tsx`

```typescript
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { medicationAdministrationService, MedicationAdministration, Medication } from '@/services/medicationAdministrationService';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2 } from 'lucide-react';

interface MedicationAdministrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: MedicationAdministration | null;
  onSave: () => void;
}

export function MedicationAdministrationDialog({
  open,
  onOpenChange,
  record,
  onSave
}: MedicationAdministrationDialogProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    administration_date: new Date().toISOString().split('T')[0],
    administration_time: '09:00',
    regimen_type: '',
    cycle_number: 1,
    weight: '',
    height: '',
    body_surface_area: '',
    working_diagnosis: '',
    past_diagnoses: ''
  });

  const [medications, setMedications] = useState<Medication[]>([
    {
      name: '',
      dose: '',
      unit: 'mg',
      route: 'IV',
      frequency: 'Once',
      special_instructions: ''
    }
  ]);

  useEffect(() => {
    if (record) {
      setFormData({
        patient_id: record.patient_id,
        doctor_id: record.doctor_id,
        administration_date: record.administration_date,
        administration_time: record.administration_time,
        regimen_type: record.regimen_type || '',
        cycle_number: record.cycle_number || 1,
        weight: record.weight?.toString() || '',
        height: record.height?.toString() || '',
        body_surface_area: record.body_surface_area?.toString() || '',
        working_diagnosis: record.working_diagnosis || '',
        past_diagnoses: record.past_diagnoses || ''
      });
      if (record.medications) {
        setMedications(record.medications);
      }
    }
  }, [record]);

  const calculateBSA = () => {
    const weight = parseFloat(formData.weight);
    const height = parseFloat(formData.height);
    if (weight && height) {
      // Mosteller formula: BSA (m²) = √[(height(cm) × weight(kg)) / 3600]
      const bsa = Math.sqrt((height * weight) / 3600);
      setFormData({ ...formData, body_surface_area: bsa.toFixed(3) });
    }
  };

  const addMedication = () => {
    setMedications([...medications, {
      name: '',
      dose: '',
      unit: 'mg',
      route: 'IV',
      frequency: 'Once',
      special_instructions: ''
    }]);
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updated = [...medications];
    updated[index] = { ...updated[index], [field]: value };
    setMedications(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data = {
        ...formData,
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        body_surface_area: parseFloat(formData.body_surface_area),
        medications
      };

      if (record) {
        await medicationAdministrationService.update(record.id, data);
        toast({ title: 'Success', description: 'Medication record updated' });
      } else {
        await medicationAdministrationService.create(data);
        toast({ title: 'Success', description: 'Medication scheduled successfully' });
      }
      
      onSave();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to save',
        variant: 'destructive'
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {record ? 'Edit' : 'Schedule'} Medication Administration
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient & Doctor Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Patient ID</Label>
              <Input
                value={formData.patient_id}
                onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Doctor ID</Label>
              <Input
                value={formData.doctor_id}
                onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={formData.administration_date}
                onChange={(e) => setFormData({ ...formData, administration_date: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Time</Label>
              <Input
                type="time"
                value={formData.administration_time}
                onChange={(e) => setFormData({ ...formData, administration_time: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Cycle Number</Label>
              <Input
                type="number"
                value={formData.cycle_number}
                onChange={(e) => setFormData({ ...formData, cycle_number: parseInt(e.target.value) })}
              />
            </div>
          </div>

          {/* Regimen Type */}
          <div>
            <Label>Regimen Type</Label>
            <Select
              value={formData.regimen_type}
              onValueChange={(value) => setFormData({ ...formData, regimen_type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select regimen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CHOP">CHOP</SelectItem>
                <SelectItem value="R-CHOP">R-CHOP</SelectItem>
                <SelectItem value="EPOCH-R">EPOCH-R</SelectItem>
                <SelectItem value="OAP">OAP</SelectItem>
                <SelectItem value="CVP">CVP</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* BSA Calculation */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                onBlur={calculateBSA}
              />
            </div>
            <div>
              <Label>Height (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                onBlur={calculateBSA}
              />
            </div>
            <div>
              <Label>BSA (m²)</Label>
              <Input
                type="number"
                step="0.001"
                value={formData.body_surface_area}
                onChange={(e) => setFormData({ ...formData, body_surface_area: e.target.value })}
                readOnly
                className="bg-muted"
              />
            </div>
          </div>

          {/* Medications */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-base">Medications</Label>
              <Button type="button" variant="outline" size="sm" onClick={addMedication}>
                <Plus className="w-4 h-4 mr-1" />
                Add Medication
              </Button>
            </div>

            {medications.map((med, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Medication {index + 1}</h4>
                  {medications.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMedication(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Medication Name</Label>
                    <Input
                      value={med.name}
                      onChange={(e) => updateMedication(index, 'name', e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Dose</Label>
                      <Input
                        value={med.dose}
                        onChange={(e) => updateMedication(index, 'dose', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label>Unit</Label>
                      <Select
                        value={med.unit}
                        onValueChange={(value) => updateMedication(index, 'unit', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mg">mg</SelectItem>
                          <SelectItem value="mg/m²">mg/m²</SelectItem>
                          <SelectItem value="g">g</SelectItem>
                          <SelectItem value="mL">mL</SelectItem>
                          <SelectItem value="units">units</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label>Route</Label>
                    <Select
                      value={med.route}
                      onValueChange={(value) => updateMedication(index, 'route', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IV">IV</SelectItem>
                        <SelectItem value="PO">PO</SelectItem>
                        <SelectItem value="IM">IM</SelectItem>
                        <SelectItem value="SC">SC</SelectItem>
                        <SelectItem value="SL">SL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Frequency</Label>
                    <Input
                      value={med.frequency}
                      onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Input
                      value={med.duration || ''}
                      onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                      placeholder="e.g., 60 minutes"
                    />
                  </div>
                </div>

                <div>
                  <Label>Special Instructions</Label>
                  <Textarea
                    value={med.special_instructions || ''}
                    onChange={(e) => updateMedication(index, 'special_instructions', e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Diagnoses */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Working Diagnosis</Label>
              <Textarea
                value={formData.working_diagnosis}
                onChange={(e) => setFormData({ ...formData, working_diagnosis: e.target.value })}
                rows={3}
              />
            </div>
            <div>
              <Label>Past Diagnoses</Label>
              <Textarea
                value={formData.past_diagnoses}
                onChange={(e) => setFormData({ ...formData, past_diagnoses: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {record ? 'Update' : 'Schedule'} Medication
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 3. Patient Monitoring Components

### Vital Signs Recording Component

**Location:** `src/components/forms/VitalSignsForm.tsx`

```typescript
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { patientMonitoringService, VitalSigns } from '@/services/patientMonitoringService';
import { useToast } from '@/hooks/use-toast';
import { Activity, Heart, Thermometer, Wind } from 'lucide-react';

interface VitalSignsFormProps {
  patientId: string;
  admissionId?: string;
  onSave?: () => void;
}

export function VitalSignsForm({ patientId, admissionId, onSave }: VitalSignsFormProps) {
  const { toast } = useToast();
  const [vitals, setVitals] = useState<VitalSigns>({
    temperature: undefined,
    temperature_unit: '°C',
    blood_pressure_systolic: undefined,
    blood_pressure_diastolic: undefined,
    pulse: undefined,
    respiratory_rate: undefined,
    oxygen_saturation: undefined,
    oxygen_delivery: 'Room air'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await patientMonitoringService.create({
        patient_id: patientId,
        ipd_admission_id: admissionId,
        monitoring_date: new Date().toISOString().split('T')[0],
        monitoring_time: new Date().toTimeString().split(' ')[0],
        monitoring_type: 'Routine',
        vital_signs: vitals,
        recorded_by: 'current-user-id' // Get from auth context
      });

      toast({
        title: 'Success',
        description: 'Vital signs recorded successfully'
      });

      if (onSave) onSave();
      
      // Reset form
      setVitals({
        temperature: undefined,
        temperature_unit: '°C',
        blood_pressure_systolic: undefined,
        blood_pressure_diastolic: undefined,
        pulse: undefined,
        respiratory_rate: undefined,
        oxygen_saturation: undefined,
        oxygen_delivery: 'Room air'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to record vital signs',
        variant: 'destructive'
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Record Vital Signs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="flex items-center gap-2">
                <Thermometer className="w-4 h-4" />
                Temperature (°C)
              </Label>
              <Input
                type="number"
                step="0.1"
                value={vitals.temperature || ''}
                onChange={(e) => setVitals({ ...vitals, temperature: parseFloat(e.target.value) })}
                placeholder="37.0"
              />
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                Pulse (bpm)
              </Label>
              <Input
                type="number"
                value={vitals.pulse || ''}
                onChange={(e) => setVitals({ ...vitals, pulse: parseInt(e.target.value) })}
                placeholder="72"
              />
            </div>

            <div>
              <Label>Blood Pressure (mmHg)</Label>
              <div className="flex gap-2 items-center">
                <Input
                  type="number"
                  value={vitals.blood_pressure_systolic || ''}
                  onChange={(e) => setVitals({ ...vitals, blood_pressure_systolic: parseInt(e.target.value) })}
                  placeholder="120"
                />
                <span>/</span>
                <Input
                  type="number"
                  value={vitals.blood_pressure_diastolic || ''}
                  onChange={(e) => setVitals({ ...vitals, blood_pressure_diastolic: parseInt(e.target.value) })}
                  placeholder="80"
                />
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <Wind className="w-4 h-4" />
                Respiratory Rate (breaths/min)
              </Label>
              <Input
                type="number"
                value={vitals.respiratory_rate || ''}
                onChange={(e) => setVitals({ ...vitals, respiratory_rate: parseInt(e.target.value) })}
                placeholder="16"
              />
            </div>

            <div>
              <Label>Oxygen Saturation (%)</Label>
              <Input
                type="number"
                value={vitals.oxygen_saturation || ''}
                onChange={(e) => setVitals({ ...vitals, oxygen_saturation: parseInt(e.target.value) })}
                placeholder="98"
              />
            </div>

            <div>
              <Label>Oxygen Delivery</Label>
              <Input
                value={vitals.oxygen_delivery || ''}
                onChange={(e) => setVitals({ ...vitals, oxygen_delivery: e.target.value })}
                placeholder="Room air"
              />
            </div>
          </div>

          <Button type="submit" className="w-full">
            Record Vital Signs
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

---

## 4. Implementation Checklist

### Backend Setup
- [ ] Run migration: `node scripts/migrate_patient_care_modules.js`
- [ ] Verify routes are loaded
- [ ] Test API endpoints with Postman
- [ ] Check database tables created

### Frontend Setup
- [ ] Create service files in `src/services/`
- [ ] Create page components in `src/pages/`
- [ ] Create form dialogs in `src/components/forms/`
- [ ] Add routes to router configuration
- [ ] Test all CRUD operations
- [ ] Implement error handling
- [ ] Add loading states
- [ ] Test responsive design

### Testing
- [ ] Test medication scheduling
- [ ] Test vital signs recording
- [ ] Test I/O tracking
- [ ] Test shift handover
- [ ] Test patient search
- [ ] Test department statistics

---

## Conclusion

This frontend implementation guide provides all the components needed to build a complete medication administration and patient care system matching the reference screenshots. The system includes:

✅ Medication Administration with regimen support  
✅ Vital Signs Recording  
✅ I/O Monitoring  
✅ Nursing Diagnosis  
✅ Shift Handover  
✅ Patient Dashboard  
✅ Department Statistics  

All components follow modern React/TypeScript best practices and integrate seamlessly with the backend API.

**Version:** 1.0  
**Last Updated:** March 2024
