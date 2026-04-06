import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Plus, ClipboardCheck, AlertCircle, CheckCircle2, XCircle, Eye, Edit, Trash2, Search, Loader2, Target, Activity } from 'lucide-react';
import { EntityCombobox } from '@/components/ui/entity-combobox';
import { nursingDiagnosisService } from '@/services/nursingDiagnosisService';
import type { NursingDiagnosis, Goal, Intervention } from '@/services/nursingDiagnosisService';
import { useToast } from '@/hooks/use-toast';

const NANDA_DIAGNOSES = [
  'Acute Pain', 'Chronic Pain', 'Impaired Physical Mobility', 'Risk for Falls',
  'Ineffective Airway Clearance', 'Impaired Gas Exchange', 'Decreased Cardiac Output',
  'Deficient Fluid Volume', 'Excess Fluid Volume', 'Imbalanced Nutrition: Less Than Body Requirements',
  'Risk for Infection', 'Impaired Skin Integrity', 'Risk for Impaired Skin Integrity',
  'Disturbed Sleep Pattern', 'Anxiety', 'Fear', 'Ineffective Coping',
  'Deficient Knowledge', 'Impaired Urinary Elimination', 'Constipation',
  'Ineffective Tissue Perfusion', 'Self-Care Deficit', 'Social Isolation',
  'Risk for Bleeding', 'Risk for Aspiration', 'Other'
];
const PRIORITIES = ['High', 'Medium', 'Low'];
const STATUSES = ['Active', 'Resolved', 'Discontinued'];

const priorityStyles: Record<string, string> = {
  High: 'bg-red-100 text-red-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-green-100 text-green-800'
};

const statusStyles: Record<string, { bg: string; icon: any }> = {
  Active: { bg: 'bg-blue-100 text-blue-800', icon: AlertCircle },
  Resolved: { bg: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  Discontinued: { bg: 'bg-gray-100 text-gray-800', icon: XCircle }
};

const emptyGoal: Goal = { goal: '', timeframe: '', met: false };
const emptyIntervention: Intervention = { intervention: '', frequency: '', performed: false };
const emptyForm = {
  patient_id: '', patient_name: '', nurse_id: '', nurse_name: '', ipd_admission_id: '',
  diagnosis_date: new Date().toISOString().split('T')[0],
  diagnosis_statement: '', custom_statement: '',
  priority: 'Medium' as NursingDiagnosis['priority'],
  status: 'Active' as NursingDiagnosis['status'],
  outcome: '', resolution_date: ''
};

export default function NursingDiagnosis() {
  const [allDiagnoses, setAllDiagnoses] = useState<NursingDiagnosis[]>([]);
  const [diagnoses, setDiagnoses] = useState<NursingDiagnosis[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [viewDx, setViewDx] = useState<NursingDiagnosis | null>(null);
  const [editDx, setEditDx] = useState<NursingDiagnosis | null>(null);
  const [resolveId, setResolveId] = useState<string | null>(null);
  const [resolveForm, setResolveForm] = useState({ outcome: '', resolution_date: new Date().toISOString().split('T')[0] });
  const [form, setForm] = useState({ ...emptyForm });
  const [relatedFactors, setRelatedFactors] = useState<string[]>(['']);
  const [defChars, setDefChars] = useState<string[]>(['']);
  const [goals, setGoals] = useState<Goal[]>([{ ...emptyGoal }]);
  const [interventions, setInterventions] = useState<Intervention[]>([{ ...emptyIntervention }]);
  const { toast } = useToast();

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    let f = allDiagnoses;
    if (filterStatus !== 'all') f = f.filter(d => d.status === filterStatus);
    if (filterPriority !== 'all') f = f.filter(d => d.priority === filterPriority);
    if (search) f = f.filter(d =>
      d.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.diagnosis_statement?.toLowerCase().includes(search.toLowerCase()) ||
      d.patient_code?.toLowerCase().includes(search.toLowerCase())
    );
    setDiagnoses(f);
  }, [search, filterStatus, filterPriority, allDiagnoses]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await nursingDiagnosisService.getAll({ limit: 100 });
      const data = res.data || [];
      setAllDiagnoses(data); setDiagnoses(data);
    } catch { toast({ title: 'Error', description: 'Failed to load nursing diagnoses', variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setForm({ ...emptyForm }); setRelatedFactors(['']); setDefChars(['']);
    setGoals([{ ...emptyGoal }]); setInterventions([{ ...emptyIntervention }]);
    setEditDx(null); setCreateOpen(true);
  };

  const openEdit = (d: NursingDiagnosis) => {
    setForm({
      patient_id: d.patient_id, patient_name: d.patient_name || '', nurse_id: d.nurse_id, nurse_name: d.nurse_name || '', ipd_admission_id: d.ipd_admission_id || '',
      diagnosis_date: d.diagnosis_date, diagnosis_statement: d.diagnosis_statement,
      custom_statement: '', priority: d.priority, status: d.status,
      outcome: d.outcome || '', resolution_date: d.resolution_date || ''
    });
    setRelatedFactors(d.related_factors?.length ? d.related_factors : ['']);
    setDefChars(d.defining_characteristics?.length ? d.defining_characteristics : ['']);
    setGoals(d.goals?.length ? d.goals : [{ ...emptyGoal }]);
    setInterventions(d.interventions?.length ? d.interventions : [{ ...emptyIntervention }]);
    setEditDx(d); setCreateOpen(true);
  };

  const handleSave = async () => {
    const stmt = form.diagnosis_statement === 'Other' ? form.custom_statement : form.diagnosis_statement;
    if (!form.patient_id || !stmt) {
      toast({ title: 'Validation', description: 'Patient ID and diagnosis statement are required', variant: 'destructive' }); return;
    }
    try {
      setSaving(true);
      const payload = {
        ...form,
        diagnosis_statement: stmt,
        nurse_id: form.nurse_id || 'current-user-id',
        related_factors: relatedFactors.filter(Boolean),
        defining_characteristics: defChars.filter(Boolean),
        goals: goals.filter(g => g.goal),
        interventions: interventions.filter(i => i.intervention)
      };
      if (editDx) {
        await nursingDiagnosisService.update(editDx.id, payload);
        toast({ title: 'Updated', description: 'Nursing diagnosis updated' });
      } else {
        await nursingDiagnosisService.create(payload);
        toast({ title: 'Created', description: 'Nursing diagnosis added to care plan' });
      }
      setCreateOpen(false); fetchAll();
    } catch (e: any) {
      toast({ title: 'Error', description: e?.response?.data?.message || 'Save failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleResolve = async () => {
    if (!resolveId) return;
    try {
      await nursingDiagnosisService.update(resolveId, { status: 'Resolved', outcome: resolveForm.outcome, resolution_date: resolveForm.resolution_date });
      toast({ title: 'Resolved', description: 'Diagnosis marked as resolved' });
      setResolveId(null); fetchAll();
    } catch { toast({ title: 'Error', description: 'Failed to resolve', variant: 'destructive' }); }
  };

  const handleDelete = async (id: string) => {
    try {
      await nursingDiagnosisService.update(id, { status: 'Discontinued' });
      toast({ title: 'Discontinued', description: 'Diagnosis discontinued' });
      fetchAll();
    } catch { toast({ title: 'Error', description: 'Failed to discontinue', variant: 'destructive' }); }
  };

  const active = allDiagnoses.filter(d => d.status === 'Active').length;
  const highPri = allDiagnoses.filter(d => d.priority === 'High' && d.status === 'Active').length;
  const resolved = allDiagnoses.filter(d => d.status === 'Resolved').length;

  return (
    <AdminLayout title="Nursing Diagnosis" subtitle="NANDA-I Nursing Diagnoses & Care Plans">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Active', count: active, color: 'text-blue-600' },
          { label: 'High Priority', count: highPri, color: 'text-red-600' },
          { label: 'Resolved', count: resolved, color: 'text-green-600' },
          { label: 'Total', count: allDiagnoses.length, color: 'text-gray-700' },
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
            <CardTitle className="flex items-center gap-2"><ClipboardCheck className="w-5 h-5" />Nursing Diagnoses</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search patient, diagnosis…" className="pl-8 w-52" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-32"><SelectValue placeholder="Priority" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  {PRIORITIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />New Diagnosis</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin w-6 h-6" /></div>
            : diagnoses.length === 0 ? <div className="text-center py-10 text-muted-foreground">No nursing diagnoses found</div>
            : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Diagnosis Statement</TableHead>
                    <TableHead>Related Factors</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Goals / Interventions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {diagnoses.map(d => {
                    const SI = statusStyles[d.status]?.icon || AlertCircle;
                    return (
                      <TableRow key={d.id}>
                        <TableCell className="font-medium text-sm">{d.diagnosis_date}</TableCell>
                        <TableCell>
                          <p className="font-medium">{d.patient_name || d.patient_id}</p>
                          <p className="text-xs text-muted-foreground">{d.patient_code}</p>
                        </TableCell>
                        <TableCell className="max-w-[220px]">
                          <p className="truncate font-medium text-sm">{d.diagnosis_statement}</p>
                          <p className="text-xs text-muted-foreground">Nurse: {d.nurse_name || d.nurse_id}</p>
                        </TableCell>
                        <TableCell className="text-xs max-w-[150px]">
                          {d.related_factors?.slice(0, 2).map((f, i) => <div key={i} className="truncate">• {f}</div>)}
                          {(d.related_factors?.length || 0) > 2 && <div className="text-muted-foreground">+{d.related_factors!.length - 2} more</div>}
                        </TableCell>
                        <TableCell><Badge className={priorityStyles[d.priority]}>{d.priority}</Badge></TableCell>
                        <TableCell className="text-xs">
                          <div><Target className="w-3 h-3 inline mr-1 text-blue-500" />{d.goals?.length || 0} goals</div>
                          <div><Activity className="w-3 h-3 inline mr-1 text-green-500" />{d.interventions?.length || 0} interventions</div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusStyles[d.status]?.bg}><SI className="w-3 h-3 mr-1" />{d.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => setViewDx(d)}><Eye className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => openEdit(d)}><Edit className="w-4 h-4" /></Button>
                            {d.status === 'Active' && (
                              <Button size="sm" className="h-8 px-2 text-xs bg-green-600 hover:bg-green-700"
                                onClick={() => { setResolveId(d.id); setResolveForm({ outcome: '', resolution_date: new Date().toISOString().split('T')[0] }); }}>
                                Resolve
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(d.id)}><Trash2 className="w-4 h-4" /></Button>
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
              <ClipboardCheck className="w-5 h-5" />{editDx ? 'Edit' : 'New'} Nursing Diagnosis
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Patient *</Label>
                <EntityCombobox entityType="patient" value={form.patient_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, patient_id: id, patient_name: name }))} />
              </div>
              <div>
                <Label>Nurse / Staff</Label>
                <EntityCombobox entityType="nurse" value={form.nurse_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, nurse_id: id, nurse_name: name }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Date *</Label><Input type="date" value={form.diagnosis_date} onChange={e => setForm(f => ({ ...f, diagnosis_date: e.target.value }))} /></div>
              <div><Label>Priority *</Label>
                <Select value={form.priority} onValueChange={v => setForm(f => ({ ...f, priority: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PRIORITIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {editDx && (
                <div><Label>Status</Label>
                  <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as any }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <Tabs defaultValue="diagnosis">
              <TabsList className="w-full">
                <TabsTrigger value="diagnosis" className="flex-1">Diagnosis</TabsTrigger>
                <TabsTrigger value="factors" className="flex-1">Factors</TabsTrigger>
                <TabsTrigger value="goals" className="flex-1">Goals</TabsTrigger>
                <TabsTrigger value="interventions" className="flex-1">Interventions</TabsTrigger>
              </TabsList>

              {/* Diagnosis Tab */}
              <TabsContent value="diagnosis" className="space-y-4 pt-4">
                <div>
                  <Label>NANDA-I Diagnosis Statement *</Label>
                  <Select value={form.diagnosis_statement} onValueChange={v => setForm(f => ({ ...f, diagnosis_statement: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select NANDA diagnosis…" /></SelectTrigger>
                    <SelectContent>{NANDA_DIAGNOSES.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                {form.diagnosis_statement === 'Other' && (
                  <div><Label>Custom Diagnosis Statement</Label><Textarea value={form.custom_statement} onChange={e => setForm(f => ({ ...f, custom_statement: e.target.value }))} rows={2} placeholder="Enter custom NANDA-style diagnosis…" /></div>
                )}
                <div><Label>IPD Admission ID (optional)</Label><Input value={form.ipd_admission_id} onChange={e => setForm(f => ({ ...f, ipd_admission_id: e.target.value }))} placeholder="Optional — links to admission" /></div>
              </TabsContent>

              {/* Related Factors Tab */}
              <TabsContent value="factors" className="pt-4 space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label>Related Factors (Etiology)</Label>
                    <Button type="button" variant="outline" size="sm" onClick={() => setRelatedFactors(f => [...f, ''])}><Plus className="w-3 h-3 mr-1" />Add</Button>
                  </div>
                  <div className="space-y-2">
                    {relatedFactors.map((f, i) => (
                      <div key={i} className="flex gap-2">
                        <Input value={f} onChange={e => setRelatedFactors(arr => arr.map((x, idx) => idx === i ? e.target.value : x))} placeholder={`Related factor #${i + 1}`} />
                        <Button type="button" variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => setRelatedFactors(arr => arr.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label>Defining Characteristics (Signs & Symptoms)</Label>
                    <Button type="button" variant="outline" size="sm" onClick={() => setDefChars(f => [...f, ''])}><Plus className="w-3 h-3 mr-1" />Add</Button>
                  </div>
                  <div className="space-y-2">
                    {defChars.map((c, i) => (
                      <div key={i} className="flex gap-2">
                        <Input value={c} onChange={e => setDefChars(arr => arr.map((x, idx) => idx === i ? e.target.value : x))} placeholder={`Defining characteristic #${i + 1}`} />
                        <Button type="button" variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => setDefChars(arr => arr.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Goals Tab */}
              <TabsContent value="goals" className="pt-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold">Patient Goals / Expected Outcomes</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setGoals(g => [...g, { ...emptyGoal }])}><Plus className="w-3 h-3 mr-1" />Add Goal</Button>
                </div>
                <div className="space-y-3">
                  {goals.map((g, i) => (
                    <div key={i} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-muted-foreground">Goal #{i + 1}</span>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => setGoals(arr => arr.filter((_, idx) => idx !== i))}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                      <Textarea rows={2} value={g.goal} onChange={e => setGoals(arr => arr.map((x, idx) => idx === i ? { ...x, goal: e.target.value } : x))} placeholder="Patient will demonstrate… within…" />
                      <div className="flex gap-3 items-center">
                        <div className="flex-1"><Label className="text-xs">Timeframe</Label><Input value={g.timeframe} onChange={e => setGoals(arr => arr.map((x, idx) => idx === i ? { ...x, timeframe: e.target.value } : x))} placeholder="e.g. 24 hours, 3 days" /></div>
                        <div className="flex items-center gap-2 pt-5">
                          <input type="checkbox" id={`met-${i}`} checked={g.met} onChange={e => setGoals(arr => arr.map((x, idx) => idx === i ? { ...x, met: e.target.checked } : x))} />
                          <Label htmlFor={`met-${i}`} className="text-xs cursor-pointer">Goal Met</Label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* Interventions Tab */}
              <TabsContent value="interventions" className="pt-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold">Nursing Interventions</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setInterventions(iv => [...iv, { ...emptyIntervention }])}><Plus className="w-3 h-3 mr-1" />Add</Button>
                </div>
                <div className="space-y-3">
                  {interventions.map((iv, i) => (
                    <div key={i} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-muted-foreground">Intervention #{i + 1}</span>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => setInterventions(arr => arr.filter((_, idx) => idx !== i))}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                      <Textarea rows={2} value={iv.intervention} onChange={e => setInterventions(arr => arr.map((x, idx) => idx === i ? { ...x, intervention: e.target.value } : x))} placeholder="Describe nursing intervention…" />
                      <div className="flex gap-3 items-center">
                        <div className="flex-1"><Label className="text-xs">Frequency</Label><Input value={iv.frequency} onChange={e => setInterventions(arr => arr.map((x, idx) => idx === i ? { ...x, frequency: e.target.value } : x))} placeholder="e.g. Every 4 hours, Once daily" /></div>
                        <div className="flex items-center gap-2 pt-5">
                          <input type="checkbox" id={`perf-${i}`} checked={iv.performed} onChange={e => setInterventions(arr => arr.map((x, idx) => idx === i ? { ...x, performed: e.target.checked } : x))} />
                          <Label htmlFor={`perf-${i}`} className="text-xs cursor-pointer">Performed</Label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{editDx ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewDx} onOpenChange={() => setViewDx(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nursing Diagnosis Details</DialogTitle></DialogHeader>
          {viewDx && (
            <div className="space-y-4 py-2 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Patient:</span> <span className="font-medium">{viewDx.patient_name || viewDx.patient_id}</span></div>
                <div><span className="text-muted-foreground">Nurse:</span> <span className="font-medium">{viewDx.nurse_name || viewDx.nurse_id}</span></div>
                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{viewDx.diagnosis_date}</span></div>
                <div><span className="text-muted-foreground">Priority:</span> <Badge className={priorityStyles[viewDx.priority]}>{viewDx.priority}</Badge></div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg"><p className="font-semibold">{viewDx.diagnosis_statement}</p></div>
              {viewDx.related_factors?.length ? (
                <div><p className="font-semibold mb-1">Related Factors</p>
                  <ul className="list-disc pl-5 space-y-1">{viewDx.related_factors.map((f, i) => <li key={i}>{f}</li>)}</ul>
                </div>
              ) : null}
              {viewDx.defining_characteristics?.length ? (
                <div><p className="font-semibold mb-1">Defining Characteristics</p>
                  <ul className="list-disc pl-5 space-y-1">{viewDx.defining_characteristics.map((c, i) => <li key={i}>{c}</li>)}</ul>
                </div>
              ) : null}
              {viewDx.goals?.length ? (
                <>
                  <Separator />
                  <p className="font-semibold">Goals ({viewDx.goals.length})</p>
                  {viewDx.goals.map((g, i) => (
                    <div key={i} className="border rounded p-2 bg-muted/20">
                      <div className="flex justify-between">
                        <p>{g.goal}</p>
                        <Badge className={g.met ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>{g.met ? 'Met' : 'Ongoing'}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Timeframe: {g.timeframe}</p>
                    </div>
                  ))}
                </>
              ) : null}
              {viewDx.interventions?.length ? (
                <>
                  <Separator />
                  <p className="font-semibold">Interventions ({viewDx.interventions.length})</p>
                  {viewDx.interventions.map((iv, i) => (
                    <div key={i} className="border rounded p-2 bg-muted/20">
                      <div className="flex justify-between">
                        <p>{iv.intervention}</p>
                        <Badge className={iv.performed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>{iv.performed ? 'Done' : 'Pending'}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Frequency: {iv.frequency}</p>
                    </div>
                  ))}
                </>
              ) : null}
              {viewDx.outcome && <div><p className="text-muted-foreground">Outcome:</p><p>{viewDx.outcome}</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Resolve Dialog */}
      <Dialog open={!!resolveId} onOpenChange={() => setResolveId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-600" />Resolve Nursing Diagnosis</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label>Resolution Date</Label><Input type="date" value={resolveForm.resolution_date} onChange={e => setResolveForm(f => ({ ...f, resolution_date: e.target.value }))} /></div>
            <div><Label>Outcome / Evaluation *</Label><Textarea rows={3} value={resolveForm.outcome} onChange={e => setResolveForm(f => ({ ...f, outcome: e.target.value }))} placeholder="Describe patient outcome, goals met, evaluation…" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveId(null)}>Cancel</Button>
            <Button onClick={handleResolve} disabled={!resolveForm.outcome} className="bg-green-600 hover:bg-green-700">Mark Resolved</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
