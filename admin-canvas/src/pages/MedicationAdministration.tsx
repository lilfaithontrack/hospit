import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Plus, Clock, CheckCircle, XCircle, AlertCircle, Eye, Syringe, Search, Trash2, Edit, Loader2 } from 'lucide-react';
import { EntityCombobox } from '@/components/ui/entity-combobox';
import { medicationAdministrationService } from '@/services/medicationAdministrationService';
import type { MedicationAdministration, Medication } from '@/services/medicationAdministrationService';
import { useToast } from '@/hooks/use-toast';

const REGIMENS = ['CHOP', 'R-CHOP', 'EPOCH-R', 'OAP', 'CVP', 'DHAP', 'ICE', 'Other'];
const ROUTES = ['IV', 'PO', 'IM', 'SC', 'SL', 'PR', 'Topical'];
const UNITS = ['mg', 'mg/m²', 'mg/kg', 'g', 'mL', 'units', 'mcg'];
const STATUSES = ['Scheduled', 'In Progress', 'Administered', 'Missed', 'Cancelled'];

const statusStyles: Record<string, { bg: string; icon: any }> = {
  Scheduled: { bg: 'bg-blue-100 text-blue-800', icon: Clock },
  'In Progress': { bg: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
  Administered: { bg: 'bg-green-100 text-green-800', icon: CheckCircle },
  Missed: { bg: 'bg-red-100 text-red-800', icon: XCircle },
  Cancelled: { bg: 'bg-gray-100 text-gray-800', icon: XCircle }
};

const emptyMed: Medication = { name: '', dose: '', unit: 'mg', route: 'IV', frequency: '', special_instructions: '' };

const emptyForm = {
  patient_id: '', patient_name: '', doctor_id: '', doctor_name: '', ipd_admission_id: '',
  administration_date: new Date().toISOString().split('T')[0],
  administration_time: '09:00',
  regimen_type: '', cycle_number: 1,
  weight: '', height: '', body_surface_area: '',
  working_diagnosis: '', past_diagnoses: '', notes: '',
  status: 'Scheduled' as MedicationAdministration['status']
};

export default function MedicationAdministration() {
  const [records, setRecords] = useState<MedicationAdministration[]>([]);
  const [allRecords, setAllRecords] = useState<MedicationAdministration[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState<MedicationAdministration | null>(null);
  const [administerRecord, setAdministerRecord] = useState<MedicationAdministration | null>(null);
  const [editRecord, setEditRecord] = useState<MedicationAdministration | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [medications, setMedications] = useState<Medication[]>([{ ...emptyMed }]);
  const [administerForm, setAdministerForm] = useState({ actual_administration_time: '', patient_response: '', adverse_reactions: '' });
  const { toast } = useToast();

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    let filtered = allRecords;
    if (filterStatus !== 'all') filtered = filtered.filter(r => r.status === filterStatus);
    if (search) filtered = filtered.filter(r =>
      r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.patient_code?.toLowerCase().includes(search.toLowerCase()) ||
      r.regimen_type?.toLowerCase().includes(search.toLowerCase())
    );
    setRecords(filtered);
  }, [search, filterStatus, allRecords]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await medicationAdministrationService.getAll({ limit: 100 });
      const data = res.data || [];
      setAllRecords(data);
      setRecords(data);
    } catch {
      toast({ title: 'Error', description: 'Failed to load records', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const calcBSA = (w: string, h: string) => {
    const wt = parseFloat(w), ht = parseFloat(h);
    if (wt > 0 && ht > 0) return Math.sqrt((ht * wt) / 3600).toFixed(3);
    return '';
  };

  const openCreate = () => {
    setForm({ ...emptyForm });
    setMedications([{ ...emptyMed }]);
    setEditRecord(null);
    setCreateOpen(true);
  };

  const openEdit = (r: MedicationAdministration) => {
    setForm({
      patient_id: r.patient_id, patient_name: r.patient_name || '', doctor_id: r.doctor_id, doctor_name: r.doctor_name || '', ipd_admission_id: r.ipd_admission_id || '',
      administration_date: r.administration_date, administration_time: r.administration_time,
      regimen_type: r.regimen_type || '', cycle_number: r.cycle_number || 1,
      weight: r.weight?.toString() || '', height: r.height?.toString() || '',
      body_surface_area: r.body_surface_area?.toString() || '',
      working_diagnosis: r.working_diagnosis || '', past_diagnoses: r.past_diagnoses || '',
      notes: r.notes || '', status: r.status
    });
    setMedications(r.medications?.length ? r.medications : [{ ...emptyMed }]);
    setEditRecord(r);
    setCreateOpen(true);
  };

  const handleSave = async () => {
    if (!form.patient_id || !form.doctor_id) {
      toast({ title: 'Validation', description: 'Patient ID and Doctor ID are required', variant: 'destructive' });
      return;
    }
    try {
      setSaving(true);
      const payload = {
        ...form,
        cycle_number: Number(form.cycle_number),
        weight: form.weight ? parseFloat(form.weight) : undefined,
        height: form.height ? parseFloat(form.height) : undefined,
        body_surface_area: form.body_surface_area ? parseFloat(form.body_surface_area) : undefined,
        medications: medications.filter(m => m.name)
      };
      if (editRecord) {
        await medicationAdministrationService.update(editRecord.id, payload);
        toast({ title: 'Updated', description: 'Medication record updated' });
      } else {
        await medicationAdministrationService.create(payload);
        toast({ title: 'Scheduled', description: 'Medication scheduled successfully' });
      }
      setCreateOpen(false);
      fetchAll();
    } catch (e: any) {
      toast({ title: 'Error', description: e?.response?.data?.message || 'Save failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleAdminister = async () => {
    if (!administerRecord) return;
    try {
      setSaving(true);
      await medicationAdministrationService.markAsAdministered(administerRecord.id, {
        administered_by: 'current-user-id',
        actual_administration_time: administerForm.actual_administration_time || new Date().toTimeString().split(' ')[0],
        patient_response: administerForm.patient_response,
        adverse_reactions: administerForm.adverse_reactions || undefined
      });
      toast({ title: 'Administered', description: 'Medication marked as administered' });
      setAdministerRecord(null);
      fetchAll();
    } catch (e: any) {
      toast({ title: 'Error', description: e?.response?.data?.message || 'Failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await medicationAdministrationService.update(deleteId, { status: 'Cancelled' });
      toast({ title: 'Cancelled', description: 'Medication record cancelled' });
      setDeleteId(null);
      fetchAll();
    } catch {
      toast({ title: 'Error', description: 'Failed to cancel record', variant: 'destructive' });
    }
  };

  const scheduled = allRecords.filter(r => r.status === 'Scheduled').length;
  const inProg = allRecords.filter(r => r.status === 'In Progress').length;
  const administered = allRecords.filter(r => r.status === 'Administered').length;
  const missed = allRecords.filter(r => r.status === 'Missed').length;

  return (
    <AdminLayout title="Medication Administration" subtitle="Medication Administration Records (MAR)">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Scheduled', count: scheduled, color: 'text-blue-600' },
          { label: 'In Progress', count: inProg, color: 'text-yellow-600' },
          { label: 'Administered', count: administered, color: 'text-green-600' },
          { label: 'Missed', count: missed, color: 'text-red-600' },
        ].map(s => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent><div className={`text-3xl font-bold ${s.color}`}>{s.count}</div></CardContent>
          </Card>
        ))}
      </div>

      {/* Main table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <CardTitle className="flex items-center gap-2"><Syringe className="w-5 h-5" />Medication Schedule</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search patient, regimen…" className="pl-8 w-52" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36"><SelectValue placeholder="All Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />Schedule</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin w-6 h-6" /></div>
          ) : records.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No records found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date / Time</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Regimen</TableHead>
                  <TableHead>BSA</TableHead>
                  <TableHead>Medications</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map(r => {
                  const SI = statusStyles[r.status]?.icon || Clock;
                  return (
                    <TableRow key={r.id}>
                      <TableCell>
                        <p className="font-medium">{r.administration_date}</p>
                        <p className="text-xs text-muted-foreground font-mono">{r.administration_time}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{r.patient_name || r.patient_id}</p>
                        <p className="text-xs text-muted-foreground">{r.patient_code}</p>
                      </TableCell>
                      <TableCell>
                        {r.regimen_type && <Badge variant="outline">{r.regimen_type}</Badge>}
                        {r.cycle_number && <span className="text-xs ml-1 text-muted-foreground">Cycle {r.cycle_number}</span>}
                      </TableCell>
                      <TableCell className="text-sm">{r.body_surface_area ? `${r.body_surface_area} m²` : '-'}</TableCell>
                      <TableCell>
                        <div className="text-xs space-y-0.5">
                          {r.medications?.slice(0, 2).map((m, i) => (
                            <div key={i} className="font-medium">{m.name} <span className="text-muted-foreground">{m.dose}{m.unit} {m.route}</span></div>
                          ))}
                          {(r.medications?.length || 0) > 2 && <div className="text-muted-foreground">+{r.medications!.length - 2} more</div>}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs max-w-[140px] truncate">{r.working_diagnosis || '-'}</TableCell>
                      <TableCell>
                        <Badge className={statusStyles[r.status]?.bg}>
                          <SI className="w-3 h-3 mr-1" />{r.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setViewRecord(r)}><Eye className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => openEdit(r)}><Edit className="w-4 h-4" /></Button>
                          {r.status === 'Scheduled' && (
                            <Button size="sm" className="h-8 px-2 text-xs" onClick={() => { setAdministerRecord(r); setAdministerForm({ actual_administration_time: '', patient_response: '', adverse_reactions: '' }); }}>
                              Administer
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteId(r.id)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Syringe className="w-5 h-5" />{editRecord ? 'Edit' : 'Schedule'} Medication Administration
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {/* Patient / Doctor */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Patient *</Label>
                <EntityCombobox entityType="patient" value={form.patient_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, patient_id: id, patient_name: name }))} />
              </div>
              <div>
                <Label>Doctor *</Label>
                <EntityCombobox entityType="doctor" value={form.doctor_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, doctor_id: id, doctor_name: name }))} />
              </div>
            </div>
            <div><Label>IPD Admission ID</Label><Input value={form.ipd_admission_id} onChange={e => setForm(f => ({ ...f, ipd_admission_id: e.target.value }))} placeholder="Optional" /></div>

            <Separator />
            {/* Date / Time / Regimen */}
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Date *</Label><Input type="date" value={form.administration_date} onChange={e => setForm(f => ({ ...f, administration_date: e.target.value }))} /></div>
              <div><Label>Time *</Label><Input type="time" value={form.administration_time} onChange={e => setForm(f => ({ ...f, administration_time: e.target.value }))} /></div>
              <div><Label>Cycle #</Label><Input type="number" min={1} value={form.cycle_number} onChange={e => setForm(f => ({ ...f, cycle_number: Number(e.target.value) }))} /></div>
            </div>
            <div><Label>Regimen Type</Label>
              <Select value={form.regimen_type} onValueChange={v => setForm(f => ({ ...f, regimen_type: v }))}>
                <SelectTrigger><SelectValue placeholder="Select regimen" /></SelectTrigger>
                <SelectContent>{REGIMENS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <Separator />
            {/* BSA Calculation */}
            <div>
              <p className="text-sm font-semibold mb-2">BSA Calculation (Mosteller Formula)</p>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Weight (kg)</Label><Input type="number" step="0.1" value={form.weight} onChange={e => { const w = e.target.value; setForm(f => ({ ...f, weight: w, body_surface_area: calcBSA(w, f.height) })); }} /></div>
                <div><Label>Height (cm)</Label><Input type="number" step="0.1" value={form.height} onChange={e => { const h = e.target.value; setForm(f => ({ ...f, height: h, body_surface_area: calcBSA(f.weight, h) })); }} /></div>
                <div><Label>BSA (m²) — auto</Label><Input readOnly value={form.body_surface_area} className="bg-muted" placeholder="Auto-calculated" /></div>
              </div>
            </div>

            <Separator />
            {/* Medications */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm font-semibold">Medications</p>
                <Button type="button" variant="outline" size="sm" onClick={() => setMedications(m => [...m, { ...emptyMed }])}>
                  <Plus className="w-4 h-4 mr-1" />Add Drug
                </Button>
              </div>
              <div className="space-y-3">
                {medications.map((med, i) => (
                  <div key={i} className="border rounded-lg p-3 space-y-3 bg-muted/30">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-muted-foreground">Drug #{i + 1}</span>
                      {medications.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => setMedications(m => m.filter((_, idx) => idx !== i))}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label className="text-xs">Drug Name *</Label><Input value={med.name} onChange={e => setMedications(m => m.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} placeholder="e.g. Cyclophosphamide" /></div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><Label className="text-xs">Dose</Label><Input value={med.dose} onChange={e => setMedications(m => m.map((x, idx) => idx === i ? { ...x, dose: e.target.value } : x))} placeholder="750" /></div>
                        <div><Label className="text-xs">Unit</Label>
                          <Select value={med.unit} onValueChange={v => setMedications(m => m.map((x, idx) => idx === i ? { ...x, unit: v } : x))}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>{UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div><Label className="text-xs">Route</Label>
                        <Select value={med.route} onValueChange={v => setMedications(m => m.map((x, idx) => idx === i ? { ...x, route: v } : x))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{ROUTES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div><Label className="text-xs">Frequency</Label><Input value={med.frequency} onChange={e => setMedications(m => m.map((x, idx) => idx === i ? { ...x, frequency: e.target.value } : x))} placeholder="Day 1" /></div>
                      <div><Label className="text-xs">Duration</Label><Input value={med.duration || ''} onChange={e => setMedications(m => m.map((x, idx) => idx === i ? { ...x, duration: e.target.value } : x))} placeholder="60 min" /></div>
                    </div>
                    <div><Label className="text-xs">Special Instructions</Label><Input value={med.special_instructions || ''} onChange={e => setMedications(m => m.map((x, idx) => idx === i ? { ...x, special_instructions: e.target.value } : x))} placeholder="Monitor for reactions…" /></div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />
            {/* Diagnoses */}
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Working Diagnosis</Label><Textarea value={form.working_diagnosis} onChange={e => setForm(f => ({ ...f, working_diagnosis: e.target.value }))} rows={2} /></div>
              <div><Label>Past Diagnoses</Label><Textarea value={form.past_diagnoses} onChange={e => setForm(f => ({ ...f, past_diagnoses: e.target.value }))} rows={2} /></div>
            </div>
            <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} /></div>
            {editRecord && (
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{editRecord ? 'Update' : 'Schedule'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewRecord} onOpenChange={() => setViewRecord(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Medication Record Details</DialogTitle></DialogHeader>
          {viewRecord && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Patient:</span> <span className="font-medium">{viewRecord.patient_name || viewRecord.patient_id}</span></div>
                <div><span className="text-muted-foreground">Doctor:</span> <span className="font-medium">{viewRecord.doctor_name || viewRecord.doctor_id}</span></div>
                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{viewRecord.administration_date}</span></div>
                <div><span className="text-muted-foreground">Time:</span> <span className="font-medium font-mono">{viewRecord.administration_time}</span></div>
                <div><span className="text-muted-foreground">Regimen:</span> <span className="font-medium">{viewRecord.regimen_type || '-'} {viewRecord.cycle_number ? `(Cycle ${viewRecord.cycle_number})` : ''}</span></div>
                <div><span className="text-muted-foreground">BSA:</span> <span className="font-medium">{viewRecord.body_surface_area ? `${viewRecord.body_surface_area} m²` : '-'}</span></div>
                <div><span className="text-muted-foreground">Weight:</span> <span className="font-medium">{viewRecord.weight ? `${viewRecord.weight} kg` : '-'}</span></div>
                <div><span className="text-muted-foreground">Height:</span> <span className="font-medium">{viewRecord.height ? `${viewRecord.height} cm` : '-'}</span></div>
              </div>
              <Separator />
              <div>
                <p className="font-semibold mb-2">Medications ({viewRecord.medications?.length || 0})</p>
                <div className="space-y-2">
                  {viewRecord.medications?.map((m, i) => (
                    <div key={i} className="border rounded p-2 text-sm bg-muted/20">
                      <div className="font-medium">{m.name} — {m.dose}{m.unit} {m.route}</div>
                      <div className="text-muted-foreground">{m.frequency}{m.duration ? ` | ${m.duration}` : ''}</div>
                      {m.special_instructions && <div className="text-xs text-orange-600 mt-1">{m.special_instructions}</div>}
                    </div>
                  ))}
                </div>
              </div>
              {viewRecord.working_diagnosis && <div><p className="text-muted-foreground text-xs">Working Diagnosis</p><p className="text-sm">{viewRecord.working_diagnosis}</p></div>}
              {viewRecord.adverse_reactions && <div><p className="text-muted-foreground text-xs">Adverse Reactions</p><p className="text-sm text-red-600">{viewRecord.adverse_reactions}</p></div>}
              {viewRecord.patient_response && <div><p className="text-muted-foreground text-xs">Patient Response</p><p className="text-sm">{viewRecord.patient_response}</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Administer Dialog */}
      <Dialog open={!!administerRecord} onOpenChange={() => setAdministerRecord(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-600" />Mark as Administered</DialogTitle></DialogHeader>
          {administerRecord && (
            <div className="space-y-4 py-2">
              <div className="p-3 bg-muted rounded-lg text-sm">
                <p className="font-medium">{administerRecord.patient_name || administerRecord.patient_id}</p>
                <p className="text-muted-foreground">{administerRecord.regimen_type} — {administerRecord.medications?.length} medication(s)</p>
              </div>
              <div><Label>Actual Administration Time</Label><Input type="time" value={administerForm.actual_administration_time} onChange={e => setAdministerForm(f => ({ ...f, actual_administration_time: e.target.value }))} /></div>
              <div><Label>Patient Response *</Label><Textarea rows={2} placeholder="e.g. Tolerated well, no immediate reactions" value={administerForm.patient_response} onChange={e => setAdministerForm(f => ({ ...f, patient_response: e.target.value }))} /></div>
              <div><Label>Adverse Reactions (if any)</Label><Textarea rows={2} placeholder="Leave blank if none" value={administerForm.adverse_reactions} onChange={e => setAdministerForm(f => ({ ...f, adverse_reactions: e.target.value }))} /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdministerRecord(null)}>Cancel</Button>
            <Button onClick={handleAdminister} disabled={saving || !administerForm.patient_response} className="bg-green-600 hover:bg-green-700">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Confirm Administered
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete / Cancel Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Cancel Medication Record?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will mark the record as Cancelled. This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Keep</Button>
            <Button variant="destructive" onClick={handleDelete}>Cancel Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
