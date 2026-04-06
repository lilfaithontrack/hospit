# Advanced Doctor Management Modules - Frontend Guide

## Overview

This guide covers the implementation of advanced doctor management features in the Admin Canvas frontend, including OPD management, diagnosis tracking, clinical protocols, and doctor specializations.

---

## Table of Contents

1. [Doctor Management Pages](#doctor-management-pages)
2. [OPD Module](#opd-module)
3. [Diagnosis Management](#diagnosis-management)
4. [Clinical Protocols](#clinical-protocols)
5. [Doctor Specializations](#doctor-specializations)
6. [Service Layer](#service-layer)
7. [Component Library](#component-library)
8. [Best Practices](#best-practices)

---

## 1. Doctor Management Pages

### Current Implementation

**Location:** `src/pages/Doctors.tsx`

The Doctors page provides:
- Doctor listing with search and filters
- Doctor profile management
- Status tracking
- Specialization display
- Quick actions (View, Edit, Delete)

### Recommended Enhancements

#### Add Specialization Management
```typescript
// src/components/forms/DoctorSpecializationDialog.tsx
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { doctorSpecializationService } from '@/services/doctorSpecializationService';

interface DoctorSpecializationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: string;
  onSave: () => void;
}

export function DoctorSpecializationDialog({ 
  open, 
  onOpenChange, 
  doctorId, 
  onSave 
}: DoctorSpecializationDialogProps) {
  const [formData, setFormData] = useState({
    specialization: '',
    board_certification: false,
    certifying_body: '',
    certification_number: '',
    certification_date: '',
    expiry_date: '',
    is_primary: false,
    years_of_experience: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await doctorSpecializationService.create({
      doctor_id: doctorId,
      ...formData
    });
    onSave();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Specialization</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Specialization</Label>
              <Input
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Years of Experience</Label>
              <Input
                type="number"
                value={formData.years_of_experience}
                onChange={(e) => setFormData({ ...formData, years_of_experience: parseInt(e.target.value) })}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.board_certification}
              onChange={(e) => setFormData({ ...formData, board_certification: e.target.checked })}
            />
            <Label>Board Certified</Label>
          </div>

          {formData.board_certification && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Certifying Body</Label>
                <Input
                  value={formData.certifying_body}
                  onChange={(e) => setFormData({ ...formData, certifying_body: e.target.value })}
                />
              </div>
              <div>
                <Label>Certification Number</Label>
                <Input
                  value={formData.certification_number}
                  onChange={(e) => setFormData({ ...formData, certification_number: e.target.value })}
                />
              </div>
              <div>
                <Label>Certification Date</Label>
                <Input
                  type="date"
                  value={formData.certification_date}
                  onChange={(e) => setFormData({ ...formData, certification_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Specialization</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 2. OPD Module

### Create OPD Management Page

**Location:** `src/pages/OPD.tsx`

```typescript
import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Clock } from 'lucide-react';
import { opdService, OPDVisit } from '@/services/opdService';
import { useToast } from '@/hooks/use-toast';

const statusStyles: Record<string, string> = {
  Waiting: 'bg-yellow-100 text-yellow-800',
  'In Consultation': 'bg-blue-100 text-blue-800',
  Completed: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800'
};

export default function OPD() {
  const [visits, setVisits] = useState<OPDVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchTodayVisits();
  }, []);

  const fetchTodayVisits = async () => {
    try {
      setLoading(true);
      const data = await opdService.getToday();
      setVisits(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load OPD visits',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="OPD Management" subtitle="Outpatient Department">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Visits Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visits.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Waiting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visits.filter(v => v.status === 'Waiting').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Consultation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visits.filter(v => v.status === 'In Consultation').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visits.filter(v => v.status === 'Completed').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Today's Visits</CardTitle>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Visit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Chief Complaint</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visits.map((visit) => (
                <TableRow key={visit.id}>
                  <TableCell className="font-mono font-bold">
                    #{visit.token_number}
                  </TableCell>
                  <TableCell>{visit.patient_name}</TableCell>
                  <TableCell>{visit.doctor_name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {visit.visit_time}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {visit.chief_complaint || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusStyles[visit.status]}>
                      {visit.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
```

---

## 3. Diagnosis Management

### Create Diagnosis Management Page

**Location:** `src/pages/Diagnoses.tsx`

```typescript
import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search } from 'lucide-react';
import { diagnosisService, Diagnosis } from '@/services/diagnosisService';
import { useToast } from '@/hooks/use-toast';

const severityStyles: Record<string, string> = {
  Mild: 'bg-green-100 text-green-800',
  Moderate: 'bg-yellow-100 text-yellow-800',
  Severe: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800'
};

export default function Diagnoses() {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchDiagnoses();
  }, []);

  const fetchDiagnoses = async () => {
    try {
      setLoading(true);
      const response = await diagnosisService.getAll({ limit: 100 });
      setDiagnoses(response.data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load diagnoses',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredDiagnoses = diagnoses.filter(d =>
    d.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.icd_10_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Diagnosis Management" subtitle="ICD-10 Disease Database">
      <div className="flex gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, ICD code, or category..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Add Diagnosis
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ICD-10 Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDiagnoses.map((diagnosis) => (
                <TableRow key={diagnosis.id}>
                  <TableCell className="font-mono font-semibold">
                    {diagnosis.icd_10_code}
                  </TableCell>
                  <TableCell className="font-medium">{diagnosis.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{diagnosis.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={severityStyles[diagnosis.severity]}>
                      {diagnosis.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {diagnosis.is_chronic && (
                        <Badge variant="outline" className="text-xs">Chronic</Badge>
                      )}
                      {diagnosis.is_infectious && (
                        <Badge variant="outline" className="text-xs">Infectious</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{diagnosis.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
```

---

## 4. Service Layer

### Create Service Files

**Location:** `src/services/diagnosisService.ts`

```typescript
import api from './api';

export interface Diagnosis {
  id: string;
  icd_10_code: string;
  name: string;
  description?: string;
  category?: string;
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Critical';
  symptoms?: string[];
  risk_factors?: string[];
  complications?: string[];
  treatment_guidelines?: string;
  is_chronic: boolean;
  is_infectious: boolean;
  requires_isolation: boolean;
  status: 'Active' | 'Deprecated' | 'Under Review';
  created_at: string;
  updated_at: string;
}

export const diagnosisService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/diagnoses', { params });
    return response.data;
  },

  async getById(id: string): Promise<Diagnosis> {
    const response = await api.get(`/diagnoses/${id}`);
    return response.data.data;
  },

  async getByIcdCode(code: string): Promise<Diagnosis> {
    const response = await api.get(`/diagnoses/icd/${code}`);
    return response.data.data;
  },

  async getByCategory(category: string) {
    const response = await api.get(`/diagnoses/category/${category}`);
    return response.data.data;
  },

  async getCommon(limit: number = 20) {
    const response = await api.get('/diagnoses/common', { params: { limit } });
    return response.data.data;
  },

  async create(data: Partial<Diagnosis>): Promise<Diagnosis> {
    const response = await api.post('/diagnoses', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<Diagnosis>): Promise<Diagnosis> {
    const response = await api.put(`/diagnoses/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/diagnoses/${id}`);
  }
};
```

**Location:** `src/services/opdService.ts`

```typescript
import api from './api';

export interface OPDVisit {
  id: string;
  visit_id: string;
  patient_id: string;
  patient_name?: string;
  patient_code?: string;
  doctor_id: string;
  doctor_name?: string;
  visit_date: string;
  visit_time: string;
  token_number: number;
  department_id?: string;
  chief_complaint?: string;
  history_of_present_illness?: string;
  past_medical_history?: string;
  vitals?: Record<string, any>;
  examination_findings?: string;
  diagnosis?: string;
  prescription?: string;
  investigations_ordered?: string[];
  procedures_done?: string;
  follow_up_date?: string;
  follow_up_instructions?: string;
  referral_to?: string;
  status: 'Waiting' | 'In Consultation' | 'Completed' | 'Cancelled';
  created_at: string;
  updated_at: string;
}

export const opdService = {
  async getAll(params: Record<string, any> = {}) {
    const response = await api.get('/opd', { params });
    return response.data;
  },

  async getById(id: string): Promise<OPDVisit> {
    const response = await api.get(`/opd/${id}`);
    return response.data.data;
  },

  async getToday(doctorId?: string) {
    const response = await api.get('/opd/today', { 
      params: doctorId ? { doctor_id: doctorId } : {} 
    });
    return response.data.data;
  },

  async getQueue(doctorId: string) {
    const response = await api.get('/opd/queue', { params: { doctor_id: doctorId } });
    return response.data.data;
  },

  async create(data: Partial<OPDVisit>): Promise<OPDVisit> {
    const response = await api.post('/opd', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<OPDVisit>): Promise<OPDVisit> {
    const response = await api.put(`/opd/${id}`, data);
    return response.data.data;
  },

  async addPrescription(id: string, prescription: string): Promise<OPDVisit> {
    const response = await api.post(`/opd/${id}/prescription`, { prescription });
    return response.data.data;
  }
};
```

---

## 5. Best Practices

### 1. Error Handling
Always wrap API calls in try-catch blocks and provide user feedback:

```typescript
try {
  const data = await diagnosisService.create(formData);
  toast({ title: 'Success', description: 'Diagnosis created successfully' });
} catch (error: any) {
  toast({
    title: 'Error',
    description: error.response?.data?.message || 'Operation failed',
    variant: 'destructive'
  });
}
```

### 2. Loading States
Show loading indicators during data fetching:

```typescript
{loading ? (
  <div className="flex items-center justify-center py-12">
    <Loader2 className="w-8 h-8 animate-spin" />
  </div>
) : (
  <Table>...</Table>
)}
```

### 3. Form Validation
Validate all form inputs before submission:

```typescript
const validateForm = () => {
  if (!formData.icd_10_code) {
    toast({ title: 'Error', description: 'ICD-10 code is required', variant: 'destructive' });
    return false;
  }
  return true;
};
```

### 4. Responsive Design
Use Tailwind's responsive classes:

```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
```

### 5. Accessibility
Include proper ARIA labels and keyboard navigation:

```typescript
<Button aria-label="Add new diagnosis" onClick={handleAdd}>
  <Plus className="w-4 h-4" />
</Button>
```

---

## 6. Integration Checklist

- [ ] Run backend migration: `node scripts/migrate_advanced_doctor_modules.js`
- [ ] Seed sample data: `node scripts/seed_doctor_modules.js`
- [ ] Create service files in `src/services/`
- [ ] Create page components in `src/pages/`
- [ ] Add routes to router configuration
- [ ] Create form dialogs for CRUD operations
- [ ] Test all API endpoints
- [ ] Implement error handling
- [ ] Add loading states
- [ ] Test responsive design
- [ ] Verify authentication/authorization

---

## Conclusion

This guide provides the foundation for implementing advanced doctor management features in the Admin Canvas. Follow the patterns established in existing pages and maintain consistency with the design system.

For questions or support, refer to the backend documentation or contact the development team.
