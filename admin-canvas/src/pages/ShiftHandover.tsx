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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, UserRoundCheck, Clock, CheckCircle, AlertCircle, Users, Eye, Edit, Trash2, Search, Loader2 } from 'lucide-react';
import { EntityCombobox } from '@/components/ui/entity-combobox';
import { shiftHandoverService } from '@/services/shiftHandoverService';
import type { ShiftHandover, PatientUpdate } from '@/services/shiftHandoverService';
import { patientService } from '@/services/patientService';
import { useToast } from '@/hooks/use-toast';

const shiftStyles: Record<string, string> = {
  Morning: 'bg-yellow-100 text-yellow-800',
  Afternoon: 'bg-orange-100 text-orange-800',
  Night: 'bg-blue-100 text-blue-800'
};

const statusStyles: Record<string, { bg: string; icon: any }> = {
  Pending: { bg: 'bg-yellow-100 text-yellow-800', icon: Clock },
  Acknowledged: { bg: 'bg-blue-100 text-blue-800', icon: AlertCircle },
  Completed: { bg: 'bg-green-100 text-green-800', icon: CheckCircle }
};

const emptyPatientUpdate: PatientUpdate = { patient_id: '', patient_name: '', room: '', diagnosis: '', condition: 'Stable', updates: '', pending_tasks: '', concerns: '' };

const emptyForm = {
  handover_date: new Date().toISOString().split('T')[0],
  handover_time: new Date().toTimeString().substring(0, 5),
  shift: 'Morning' as ShiftHandover['shift'],
  ward_id: '', department_id: '',
  outgoing_nurse_id: '', outgoing_nurse_name: '', incoming_nurse_id: '', incoming_nurse_name: '',
  total_patients: 0, critical_patients: 0, new_admissions: 0, discharges: 0,
  pending_tasks: '', equipment_status: '', medication_concerns: '', general_notes: ''
};

export default function ShiftHandover() {
  const [allHandovers, setAllHandovers] = useState<ShiftHandover[]>([]);
  const [handovers, setHandovers] = useState<ShiftHandover[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterShift, setFilterShift] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [viewHandover, setViewHandover] = useState<ShiftHandover | null>(null);
  const [editHandover, setEditHandover] = useState<ShiftHandover | null>(null);
  const [ackHandover, setAckHandover] = useState<ShiftHandover | null>(null);
  const [ackNurseId, setAckNurseId] = useState('');
  const [form, setForm] = useState({ ...emptyForm });
  const [patientUpdates, setPatientUpdates] = useState<PatientUpdate[]>([{ ...emptyPatientUpdate }]);
  const [activeAdmissions, setActiveAdmissions] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchAll();
    patientService.getAll({ limit: 300, page: 1 }).then(res => setActiveAdmissions(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let f = allHandovers;
    if (filterShift !== 'all') f = f.filter(h => h.shift === filterShift);
    if (filterStatus !== 'all') f = f.filter(h => h.status === filterStatus);
    if (search) f = f.filter(h =>
      h.outgoing_nurse_name?.toLowerCase().includes(search.toLowerCase()) ||
      h.ward_name?.toLowerCase().includes(search.toLowerCase()) ||
      h.department_name?.toLowerCase().includes(search.toLowerCase())
    );
    setHandovers(f);
  }, [search, filterShift, filterStatus, allHandovers]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await shiftHandoverService.getAll({ limit: 100 });
      const data = res.data || [];
      setAllHandovers(data); setHandovers(data);
    } catch { toast({ title: 'Error', description: 'Failed to load handovers', variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setForm({ ...emptyForm }); setPatientUpdates([{ ...emptyPatientUpdate }]);
    setEditHandover(null); setCreateOpen(true);
  };

  const openEdit = (h: ShiftHandover) => {
    setForm({
      handover_date: h.handover_date, handover_time: h.handover_time,
      shift: h.shift, ward_id: h.ward_id || '', department_id: h.department_id || '',
      outgoing_nurse_id: h.outgoing_nurse_id, outgoing_nurse_name: h.outgoing_nurse_name || '', incoming_nurse_id: h.incoming_nurse_id || '', incoming_nurse_name: h.incoming_nurse_name || '',
      total_patients: h.total_patients, critical_patients: h.critical_patients,
      new_admissions: h.new_admissions, discharges: h.discharges,
      pending_tasks: h.pending_tasks || '', equipment_status: h.equipment_status || '',
      medication_concerns: h.medication_concerns || '', general_notes: h.general_notes || ''
    });
    setPatientUpdates(h.patient_updates?.length ? h.patient_updates : [{ ...emptyPatientUpdate }]);
    setEditHandover(h); setCreateOpen(true);
  };

  const handleSave = async () => {
    if (!form.outgoing_nurse_id) { toast({ title: 'Validation', description: 'Outgoing nurse ID is required', variant: 'destructive' }); return; }
    try {
      setSaving(true);
      const payload = {
        ...form,
        outgoing_nurse_id: form.outgoing_nurse_id || 'current-user-id',
        patient_updates: patientUpdates.filter(p => p.patient_name || p.patient_id)
      };
      if (editHandover) {
        await shiftHandoverService.update(editHandover.id, payload);
        toast({ title: 'Updated', description: 'Handover updated' });
      } else {
        await shiftHandoverService.create(payload);
        toast({ title: 'Created', description: 'Shift handover created' });
      }
      setCreateOpen(false); fetchAll();
    } catch (e: any) {
      toast({ title: 'Error', description: e?.response?.data?.message || 'Save failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleAcknowledge = async () => {
    if (!ackHandover) return;
    try {
      setSaving(true);
      await shiftHandoverService.acknowledge(ackHandover.id, ackNurseId || 'current-user-id');
      toast({ title: 'Acknowledged', description: 'Shift handover acknowledged' });
      setAckHandover(null); setAckNurseId(''); fetchAll();
    } catch (e: any) {
      toast({ title: 'Error', description: e?.response?.data?.message || 'Failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleComplete = async (id: string) => {
    try {
      await shiftHandoverService.update(id, { status: 'Completed' });
      toast({ title: 'Completed', description: 'Handover marked as completed' });
      fetchAll();
    } catch { toast({ title: 'Error', description: 'Failed', variant: 'destructive' }); }
  };

  const pending = allHandovers.filter(h => h.status === 'Pending').length;
  const acknowledged = allHandovers.filter(h => h.status === 'Acknowledged').length;
  const completed = allHandovers.filter(h => h.status === 'Completed').length;

  return (
    <AdminLayout title="Shift Handover" subtitle="SBAR Nursing Shift Handover & Progress Notes">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Pending', count: pending, color: 'text-yellow-600' },
          { label: 'Acknowledged', count: acknowledged, color: 'text-blue-600' },
          { label: 'Completed', count: completed, color: 'text-green-600' },
          { label: 'Total', count: allHandovers.length, color: 'text-gray-700' },
        ].map(s => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent><div className={`text-3xl font-bold ${s.color}`}>{s.count}</div></CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <CardTitle className="flex items-center gap-2"><UserRoundCheck className="w-5 h-5" />Shift Handovers</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search nurse, ward…" className="pl-8 w-44" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={filterShift} onValueChange={setFilterShift}>
                <SelectTrigger className="w-32"><SelectValue placeholder="Shift" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Shifts</SelectItem>
                  {['Morning', 'Afternoon', 'Night'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {['Pending', 'Acknowledged', 'Completed'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />Create Handover</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin w-6 h-6" /></div>
            : handovers.length === 0 ? <div className="text-center py-10 text-muted-foreground">No shift handovers found</div>
            : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date / Time</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Ward / Dept</TableHead>
                    <TableHead>Outgoing Nurse</TableHead>
                    <TableHead>Incoming Nurse</TableHead>
                    <TableHead>Patients</TableHead>
                    <TableHead>Critical</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {handovers.map(h => {
                    const SI = statusStyles[h.status]?.icon || Clock;
                    return (
                      <TableRow key={h.id}>
                        <TableCell>
                          <p className="font-medium">{h.handover_date}</p>
                          <p className="text-xs text-muted-foreground font-mono">{h.handover_time}</p>
                        </TableCell>
                        <TableCell><Badge className={shiftStyles[h.shift]}>{h.shift}</Badge></TableCell>
                        <TableCell className="text-sm">{h.ward_name || h.department_name || '-'}</TableCell>
                        <TableCell className="text-sm">{h.outgoing_nurse_name || h.outgoing_nurse_id}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{h.incoming_nurse_name || h.incoming_nurse_id || '—'}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Users className="w-3.5 h-3.5" />{h.total_patients}
                            {h.new_admissions > 0 && <span className="text-xs text-green-600 ml-1">+{h.new_admissions}</span>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={h.critical_patients > 0 ? 'destructive' : 'secondary'}>{h.critical_patients}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusStyles[h.status]?.bg}><SI className="w-3 h-3 mr-1" />{h.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => setViewHandover(h)}><Eye className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => openEdit(h)}><Edit className="w-4 h-4" /></Button>
                            {h.status === 'Pending' && (
                              <Button size="sm" className="h-8 px-2 text-xs bg-blue-600 hover:bg-blue-700"
                                onClick={() => { setAckHandover(h); setAckNurseId(''); }}>
                                Acknowledge
                              </Button>
                            )}
                            {h.status === 'Acknowledged' && (
                              <Button size="sm" className="h-8 px-2 text-xs bg-green-600 hover:bg-green-700"
                                onClick={() => handleComplete(h.id)}>
                                Complete
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="text-destructive"
                              onClick={() => shiftHandoverService.update(h.id, { status: 'Completed' }).then(fetchAll)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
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
              <UserRoundCheck className="w-5 h-5" />{editHandover ? 'Edit' : 'Create'} Shift Handover (SBAR)
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {/* Header */}
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Date *</Label><Input type="date" value={form.handover_date} onChange={e => setForm(f => ({ ...f, handover_date: e.target.value }))} /></div>
              <div><Label>Time *</Label><Input type="time" value={form.handover_time} onChange={e => setForm(f => ({ ...f, handover_time: e.target.value }))} /></div>
              <div><Label>Shift *</Label>
                <Select value={form.shift} onValueChange={v => setForm(f => ({ ...f, shift: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Morning', 'Afternoon', 'Night'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Outgoing Nurse *</Label>
                <EntityCombobox entityType="nurse" value={form.outgoing_nurse_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, outgoing_nurse_id: id, outgoing_nurse_name: name }))} />
              </div>
              <div>
                <Label>Incoming Nurse</Label>
                <EntityCombobox entityType="nurse" value={form.incoming_nurse_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, incoming_nurse_id: id, incoming_nurse_name: name }))} />
              </div>
            </div>

            <Tabs defaultValue="situation">
              <TabsList className="w-full">
                <TabsTrigger value="situation" className="flex-1">Situation</TabsTrigger>
                <TabsTrigger value="background" className="flex-1">Background</TabsTrigger>
                <TabsTrigger value="patients" className="flex-1">Patient Updates</TabsTrigger>
                <TabsTrigger value="recommendations" className="flex-1">Recommendations</TabsTrigger>
              </TabsList>

              {/* S — Situation */}
              <TabsContent value="situation" className="space-y-4 pt-4">
                <div className="p-3 bg-blue-50 rounded text-xs text-blue-700 font-medium">
                  S — Situation: Current status of the ward at time of handover
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Ward ID</Label><Input value={form.ward_id} onChange={e => setForm(f => ({ ...f, ward_id: e.target.value }))} placeholder="ward-uuid" /></div>
                  <div><Label>Department ID</Label><Input value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))} placeholder="dept-uuid" /></div>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div><Label>Total Patients</Label><Input type="number" min={0} value={form.total_patients} onChange={e => setForm(f => ({ ...f, total_patients: parseInt(e.target.value) || 0 }))} /></div>
                  <div><Label>Critical</Label><Input type="number" min={0} value={form.critical_patients} onChange={e => setForm(f => ({ ...f, critical_patients: parseInt(e.target.value) || 0 }))} /></div>
                  <div><Label>New Admissions</Label><Input type="number" min={0} value={form.new_admissions} onChange={e => setForm(f => ({ ...f, new_admissions: parseInt(e.target.value) || 0 }))} /></div>
                  <div><Label>Discharges</Label><Input type="number" min={0} value={form.discharges} onChange={e => setForm(f => ({ ...f, discharges: parseInt(e.target.value) || 0 }))} /></div>
                </div>
              </TabsContent>

              {/* B — Background */}
              <TabsContent value="background" className="space-y-4 pt-4">
                <div className="p-3 bg-yellow-50 rounded text-xs text-yellow-700 font-medium">
                  B — Background: Relevant clinical context and equipment status
                </div>
                <div><Label>Equipment Status</Label><Textarea value={form.equipment_status} onChange={e => setForm(f => ({ ...f, equipment_status: e.target.value }))} rows={3} placeholder="Ventilators, IV pumps, monitors, defibrillators…" /></div>
                <div><Label>Medication Concerns</Label><Textarea value={form.medication_concerns} onChange={e => setForm(f => ({ ...f, medication_concerns: e.target.value }))} rows={3} placeholder="High-alert medications, near-miss events, controlled drug counts…" /></div>
              </TabsContent>

              {/* Patient Updates */}
              <TabsContent value="patients" className="pt-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold">Patient-Specific Updates</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setPatientUpdates(p => [...p, { ...emptyPatientUpdate }])}><Plus className="w-3 h-3 mr-1" />Add Patient</Button>
                </div>
                <div className="space-y-4">
                  {patientUpdates.map((pu, i) => (
                    <div key={i} className="border rounded-lg p-3 space-y-3 bg-muted/30">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-muted-foreground">Patient #{i + 1}</span>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => setPatientUpdates(arr => arr.filter((_, idx) => idx !== i))}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">Patient</Label>
                          <Select
                            value={pu.patient_id}
                            onValueChange={v => {
                              const adm = activeAdmissions.find((a: any) => a.id === v);
                              setPatientUpdates(arr => arr.map((x, idx) => idx === i ? {
                                ...x,
                                patient_id: adm?.id || v,
                                patient_name: adm?.name || v
                              } : x));
                            }}
                          >
                            <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                            <SelectContent>
                              {activeAdmissions.map((a: any) => (
                                <SelectItem key={a.id} value={a.id}>
                                  {a.name} — {a.patient_id}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div><Label className="text-xs">Room/Bed</Label><Input value={pu.room} onChange={e => setPatientUpdates(arr => arr.map((x, idx) => idx === i ? { ...x, room: e.target.value } : x))} placeholder="Auto-filled on select" /></div>
                        <div><Label className="text-xs">Condition</Label>
                          <Select value={pu.condition} onValueChange={v => setPatientUpdates(arr => arr.map((x, idx) => idx === i ? { ...x, condition: v } : x))}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {['Critical', 'Serious', 'Stable', 'Improving', 'Discharged'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div><Label className="text-xs">Diagnosis</Label><Input value={pu.diagnosis} onChange={e => setPatientUpdates(arr => arr.map((x, idx) => idx === i ? { ...x, diagnosis: e.target.value } : x))} placeholder="Primary diagnosis" /></div>
                      <div><Label className="text-xs">Shift Updates</Label><Textarea rows={2} value={pu.updates} onChange={e => setPatientUpdates(arr => arr.map((x, idx) => idx === i ? { ...x, updates: e.target.value } : x))} placeholder="Significant events, procedures, changes during shift…" /></div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><Label className="text-xs">Pending Tasks</Label><Textarea rows={2} value={pu.pending_tasks} onChange={e => setPatientUpdates(arr => arr.map((x, idx) => idx === i ? { ...x, pending_tasks: e.target.value } : x))} placeholder="Labs pending, consults requested…" /></div>
                        <div><Label className="text-xs">Concerns / Watch-Outs</Label><Textarea rows={2} value={pu.concerns} onChange={e => setPatientUpdates(arr => arr.map((x, idx) => idx === i ? { ...x, concerns: e.target.value } : x))} placeholder="Allergies, fall risk, deterioration risk…" /></div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* A/R — Assessment & Recommendations */}
              <TabsContent value="recommendations" className="space-y-4 pt-4">
                <div className="p-3 bg-green-50 rounded text-xs text-green-700 font-medium">
                  A/R — Assessment & Recommendations: Pending tasks and general notes for incoming team
                </div>
                <div><Label>Pending Tasks for Incoming Team</Label><Textarea value={form.pending_tasks} onChange={e => setForm(f => ({ ...f, pending_tasks: e.target.value }))} rows={4} placeholder="List all outstanding tasks, investigations due, procedures planned…" /></div>
                <div><Label>General Notes</Label><Textarea value={form.general_notes} onChange={e => setForm(f => ({ ...f, general_notes: e.target.value }))} rows={3} placeholder="Any other relevant information for the incoming shift…" /></div>
              </TabsContent>
            </Tabs>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{editHandover ? 'Update' : 'Create Handover'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewHandover} onOpenChange={() => setViewHandover(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Shift Handover Details</DialogTitle></DialogHeader>
          {viewHandover && (
            <div className="space-y-4 py-2 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{viewHandover.handover_date} {viewHandover.handover_time}</span></div>
                <div><span className="text-muted-foreground">Shift:</span> <Badge className={shiftStyles[viewHandover.shift]}>{viewHandover.shift}</Badge></div>
                <div><span className="text-muted-foreground">Ward/Dept:</span> <span className="font-medium">{viewHandover.ward_name || viewHandover.department_name || '-'}</span></div>
                <div><span className="text-muted-foreground">Status:</span> <Badge className={statusStyles[viewHandover.status]?.bg}>{viewHandover.status}</Badge></div>
                <div><span className="text-muted-foreground">Outgoing:</span> <span className="font-medium">{viewHandover.outgoing_nurse_name || viewHandover.outgoing_nurse_id}</span></div>
                <div><span className="text-muted-foreground">Incoming:</span> <span className="font-medium">{viewHandover.incoming_nurse_name || viewHandover.incoming_nurse_id || '—'}</span></div>
              </div>
              <div className="grid grid-cols-4 gap-3 p-3 bg-muted/30 rounded text-center">
                <div><p className="text-xs text-muted-foreground">Patients</p><p className="text-lg font-bold">{viewHandover.total_patients}</p></div>
                <div><p className="text-xs text-muted-foreground">Critical</p><p className="text-lg font-bold text-red-600">{viewHandover.critical_patients}</p></div>
                <div><p className="text-xs text-muted-foreground">Admissions</p><p className="text-lg font-bold text-green-600">+{viewHandover.new_admissions}</p></div>
                <div><p className="text-xs text-muted-foreground">Discharges</p><p className="text-lg font-bold text-blue-600">{viewHandover.discharges}</p></div>
              </div>
              {viewHandover.patient_updates?.length ? (
                <>
                  <Separator />
                  <p className="font-semibold">Patient Updates ({viewHandover.patient_updates.length})</p>
                  {viewHandover.patient_updates.map((pu, i) => (
                    <div key={i} className="border rounded p-3 space-y-1 bg-muted/20">
                      <div className="flex justify-between items-start">
                        <div><p className="font-medium">{pu.patient_name}</p><p className="text-xs text-muted-foreground">{pu.room} · {pu.diagnosis}</p></div>
                        <Badge className={pu.condition === 'Critical' ? 'bg-red-100 text-red-800' : pu.condition === 'Stable' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>{pu.condition}</Badge>
                      </div>
                      {pu.updates && <p className="text-xs">{pu.updates}</p>}
                      {pu.pending_tasks && <p className="text-xs text-orange-600">⏳ {pu.pending_tasks}</p>}
                      {pu.concerns && <p className="text-xs text-red-600">⚠️ {pu.concerns}</p>}
                    </div>
                  ))}
                </>
              ) : null}
              {viewHandover.equipment_status && <div><p className="font-semibold">Equipment Status</p><p>{viewHandover.equipment_status}</p></div>}
              {viewHandover.medication_concerns && <div><p className="font-semibold">Medication Concerns</p><p>{viewHandover.medication_concerns}</p></div>}
              {viewHandover.pending_tasks && <div><p className="font-semibold">Pending Tasks</p><p>{viewHandover.pending_tasks}</p></div>}
              {viewHandover.general_notes && <div><p className="font-semibold">General Notes</p><p>{viewHandover.general_notes}</p></div>}
              {viewHandover.acknowledged_at && <p className="text-xs text-muted-foreground">Acknowledged at: {new Date(viewHandover.acknowledged_at).toLocaleString()}</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Acknowledge Dialog */}
      <Dialog open={!!ackHandover} onOpenChange={() => setAckHandover(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-blue-600" />Acknowledge Shift Handover</DialogTitle></DialogHeader>
          {ackHandover && (
            <div className="space-y-4 py-2">
              <div className="p-3 bg-muted rounded text-sm">
                <p className="font-medium">{ackHandover.shift} Shift — {ackHandover.handover_date}</p>
                <p className="text-muted-foreground">{ackHandover.total_patients} patients · {ackHandover.critical_patients} critical</p>
                <p className="text-muted-foreground">Outgoing: {ackHandover.outgoing_nurse_name || ackHandover.outgoing_nurse_id}</p>
              </div>
              <div><Label>Incoming Nurse ID</Label><Input value={ackNurseId} onChange={e => setAckNurseId(e.target.value)} placeholder="Your staff-uuid or leave blank for current user" /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAckHandover(null)}>Cancel</Button>
            <Button onClick={handleAcknowledge} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Acknowledge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
