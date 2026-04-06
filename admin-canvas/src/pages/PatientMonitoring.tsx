import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { EntityCombobox } from '@/components/ui/entity-combobox';
import { patientMonitoringService } from '@/services/patientMonitoringService';
import type { PatientMonitoring, VitalSigns, IntakeRecord, OutputRecord } from '@/services/patientMonitoringService';
import { Activity, Heart, Thermometer, Wind, Plus, Droplets, TrendingUp, Eye, Trash2, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MONITORING_TYPES = ['Routine', 'Critical', 'Post-Op', 'ICU', 'Emergency'];
const INTAKE_TYPES = ['Oral', 'IV', 'NG Tube', 'PEG', 'TPN'];
const OUTPUT_TYPES = ['Urine', 'Drain', 'Emesis', 'Stool', 'Blood Loss', 'Other'];

const emptyVitals: VitalSigns = { temperature: undefined, temperature_unit: '°C', blood_pressure_systolic: undefined, blood_pressure_diastolic: undefined, pulse: undefined, respiratory_rate: undefined, oxygen_saturation: undefined, oxygen_delivery: 'Room air', blood_glucose: undefined };
const emptyIntake: IntakeRecord = { time: '', type: 'Oral', description: '', amount: 0, unit: 'mL' };
const emptyOutput: OutputRecord = { time: '', type: 'Urine', amount: 0, unit: 'mL', characteristics: '' };

const emptyForm = {
  patient_id: '', patient_name: '', recorded_by: '', ipd_admission_id: '',
  monitoring_date: new Date().toISOString().split('T')[0],
  monitoring_time: new Date().toTimeString().substring(0, 5),
  monitoring_type: 'Routine' as PatientMonitoring['monitoring_type'],
  consciousness_level: '', pain_score: '', mobility_status: '', notes: ''
};

export default function PatientMonitoring() {
  const [records, setRecords] = useState<PatientMonitoring[]>([]);
  const [allRecords, setAllRecords] = useState<PatientMonitoring[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState<PatientMonitoring | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [vitals, setVitals] = useState<VitalSigns>({ ...emptyVitals });
  const [intakeRows, setIntakeRows] = useState<IntakeRecord[]>([{ ...emptyIntake }]);
  const [outputRows, setOutputRows] = useState<OutputRecord[]>([{ ...emptyOutput }]);
  const { toast } = useToast();

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    let f = allRecords;
    if (filterType !== 'all') f = f.filter(r => r.monitoring_type === filterType);
    if (search) f = f.filter(r =>
      r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.patient_code?.toLowerCase().includes(search.toLowerCase())
    );
    setRecords(f);
  }, [search, filterType, allRecords]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await patientMonitoringService.getAll({ limit: 100 });
      const data = res.data || [];
      setAllRecords(data); setRecords(data);
    } catch {
      toast({ title: 'Error', description: 'Failed to load monitoring records', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const openCreate = () => {
    setForm({ ...emptyForm });
    setVitals({ ...emptyVitals });
    setIntakeRows([{ ...emptyIntake }]);
    setOutputRows([{ ...emptyOutput }]);
    setCreateOpen(true);
  };

  const handleSave = async () => {
    if (!form.patient_id) { toast({ title: 'Validation', description: 'Patient is required', variant: 'destructive' }); return; }
    try {
      setSaving(true);
      await patientMonitoringService.create({
        ...form,
        pain_score: form.pain_score ? parseInt(form.pain_score) : undefined,
        vital_signs: vitals,
        intake_records: intakeRows.filter(r => r.description || r.amount),
        output_records: outputRows.filter(r => r.amount > 0),
        recorded_by: form.recorded_by || 'current-user-id'
      });
      toast({ title: 'Recorded', description: 'Monitoring record saved successfully' });
      setCreateOpen(false);
      fetchAll();
    } catch (e: any) {
      toast({ title: 'Error', description: e?.response?.data?.message || 'Save failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await patientMonitoringService.update(deleteId, { notes: '[DELETED]' });
      toast({ title: 'Deleted', description: 'Record removed' });
      setDeleteId(null); fetchAll();
    } catch { toast({ title: 'Error', description: 'Delete failed', variant: 'destructive' }); }
  };

  const totalIntake = (records: IntakeRecord[]) => records.reduce((s, r) => s + (r.amount || 0), 0);
  const totalOutput = (records: OutputRecord[]) => records.reduce((s, r) => s + (r.amount || 0), 0);

  const typeStyles: Record<string, string> = {
    Routine: 'bg-blue-100 text-blue-800', Critical: 'bg-red-100 text-red-800',
    'Post-Op': 'bg-purple-100 text-purple-800', ICU: 'bg-orange-100 text-orange-800', Emergency: 'bg-red-200 text-red-900'
  };

  return (
    <AdminLayout title="Patient Monitoring" subtitle="Vital Signs, I/O Records & Clinical Observations">
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Records', count: allRecords.length, color: 'text-blue-600', icon: Activity },
          { label: 'Critical', count: allRecords.filter(r => r.monitoring_type === 'Critical').length, color: 'text-red-600', icon: Heart },
          { label: 'ICU', count: allRecords.filter(r => r.monitoring_type === 'ICU').length, color: 'text-orange-600', icon: Thermometer },
          { label: 'Today', count: allRecords.filter(r => r.monitoring_date === new Date().toISOString().split('T')[0]).length, color: 'text-green-600', icon: Wind },
        ].map(s => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><s.icon className="w-4 h-4" />{s.label}</CardTitle></CardHeader>
            <CardContent><div className={`text-3xl font-bold ${s.color}`}>{s.count}</div></CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <CardTitle className="flex items-center gap-2"><Activity className="w-5 h-5" />Monitoring Records</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search patient…" className="pl-8 w-48" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-36"><SelectValue placeholder="All Types" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {MONITORING_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />Record</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin w-6 h-6" /></div>
            : records.length === 0 ? <div className="text-center py-10 text-muted-foreground">No monitoring records found</div>
            : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date / Time</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Vitals</TableHead>
                    <TableHead>Pain</TableHead>
                    <TableHead>I/O Balance</TableHead>
                    <TableHead>Consciousness</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map(r => {
                    const vs = r.vital_signs || {};
                    const intake = totalIntake(r.intake_records || []);
                    const output = totalOutput(r.output_records || []);
                    const balance = intake - output;
                    return (
                      <TableRow key={r.id}>
                        <TableCell>
                          <p className="font-medium">{r.monitoring_date}</p>
                          <p className="text-xs text-muted-foreground font-mono">{r.monitoring_time}</p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{r.patient_name || r.patient_id}</p>
                          <p className="text-xs text-muted-foreground">{r.patient_code}</p>
                        </TableCell>
                        <TableCell><Badge className={typeStyles[r.monitoring_type] || ''}>{r.monitoring_type}</Badge></TableCell>
                        <TableCell className="text-xs">
                          {vs.temperature && <div>T: {vs.temperature}°C</div>}
                          {vs.blood_pressure_systolic && <div>BP: {vs.blood_pressure_systolic}/{vs.blood_pressure_diastolic}</div>}
                          {vs.pulse && <div>PR: {vs.pulse} bpm</div>}
                          {vs.oxygen_saturation && <div>SpO₂: {vs.oxygen_saturation}%</div>}
                        </TableCell>
                        <TableCell>
                          {r.pain_score !== undefined && r.pain_score !== null ? (
                            <div className={`font-bold text-sm ${r.pain_score >= 7 ? 'text-red-600' : r.pain_score >= 4 ? 'text-yellow-600' : 'text-green-600'}`}>
                              {r.pain_score}/10
                            </div>
                          ) : '-'}
                        </TableCell>
                        <TableCell className="text-xs">
                          {(intake > 0 || output > 0) ? (
                            <div>
                              <div className="text-blue-600">In: {intake} mL</div>
                              <div className="text-orange-600">Out: {output} mL</div>
                              <div className={balance >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                                {balance >= 0 ? '+' : ''}{balance} mL
                              </div>
                            </div>
                          ) : '-'}
                        </TableCell>
                        <TableCell className="text-xs max-w-[120px] truncate">{r.consciousness_level || '-'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => setViewRecord(r)}><Eye className="w-4 h-4" /></Button>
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

      {/* Create Dialog with Tabs */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Activity className="w-5 h-5" />New Monitoring Record</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            {/* Header fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Patient *</Label>
                <EntityCombobox entityType="patient" value={form.patient_id}
                  onSelect={(id, name) => setForm(f => ({ ...f, patient_id: id, patient_name: name }))} />
              </div>
              <div><Label>IPD Admission ID</Label><Input value={form.ipd_admission_id} onChange={e => setForm(f => ({ ...f, ipd_admission_id: e.target.value }))} placeholder="Optional" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Recorded By (Nurse / Staff)</Label>
                <EntityCombobox entityType="nurse" value={form.recorded_by}
                  onSelect={(id) => setForm(f => ({ ...f, recorded_by: id }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Date *</Label><Input type="date" value={form.monitoring_date} onChange={e => setForm(f => ({ ...f, monitoring_date: e.target.value }))} /></div>
              <div><Label>Time *</Label><Input type="time" value={form.monitoring_time} onChange={e => setForm(f => ({ ...f, monitoring_time: e.target.value }))} /></div>
              <div><Label>Type</Label>
                <Select value={form.monitoring_type} onValueChange={v => setForm(f => ({ ...f, monitoring_type: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{MONITORING_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <Tabs defaultValue="vitals">
              <TabsList className="w-full">
                <TabsTrigger value="vitals" className="flex-1">Vital Signs</TabsTrigger>
                <TabsTrigger value="intake" className="flex-1">Intake</TabsTrigger>
                <TabsTrigger value="output" className="flex-1">Output</TabsTrigger>
                <TabsTrigger value="assessment" className="flex-1">Assessment</TabsTrigger>
              </TabsList>

              {/* Vitals Tab */}
              <TabsContent value="vitals" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div><Label className="flex items-center gap-1"><Thermometer className="w-3 h-3" />Temperature (°C)</Label>
                    <Input type="number" step="0.1" value={vitals.temperature || ''} onChange={e => setVitals(v => ({ ...v, temperature: parseFloat(e.target.value) || undefined }))} placeholder="37.0" /></div>
                  <div><Label className="flex items-center gap-1"><Heart className="w-3 h-3" />Pulse (bpm)</Label>
                    <Input type="number" value={vitals.pulse || ''} onChange={e => setVitals(v => ({ ...v, pulse: parseInt(e.target.value) || undefined }))} placeholder="72" /></div>
                  <div><Label>BP Systolic</Label>
                    <Input type="number" value={vitals.blood_pressure_systolic || ''} onChange={e => setVitals(v => ({ ...v, blood_pressure_systolic: parseInt(e.target.value) || undefined }))} placeholder="120" /></div>
                  <div><Label>BP Diastolic</Label>
                    <Input type="number" value={vitals.blood_pressure_diastolic || ''} onChange={e => setVitals(v => ({ ...v, blood_pressure_diastolic: parseInt(e.target.value) || undefined }))} placeholder="80" /></div>
                  <div><Label className="flex items-center gap-1"><Wind className="w-3 h-3" />Resp. Rate (/min)</Label>
                    <Input type="number" value={vitals.respiratory_rate || ''} onChange={e => setVitals(v => ({ ...v, respiratory_rate: parseInt(e.target.value) || undefined }))} placeholder="16" /></div>
                  <div><Label>SpO₂ (%)</Label>
                    <Input type="number" value={vitals.oxygen_saturation || ''} onChange={e => setVitals(v => ({ ...v, oxygen_saturation: parseInt(e.target.value) || undefined }))} placeholder="98" /></div>
                  <div><Label>O₂ Delivery</Label>
                    <Input value={vitals.oxygen_delivery || ''} onChange={e => setVitals(v => ({ ...v, oxygen_delivery: e.target.value }))} placeholder="Room air" /></div>
                  <div><Label>Blood Glucose (mg/dL)</Label>
                    <Input type="number" value={vitals.blood_glucose || ''} onChange={e => setVitals(v => ({ ...v, blood_glucose: parseInt(e.target.value) || undefined }))} placeholder="95" /></div>
                </div>
              </TabsContent>

              {/* Intake Tab */}
              <TabsContent value="intake" className="pt-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold flex items-center gap-1"><Droplets className="w-4 h-4 text-blue-500" />Fluid Intake</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setIntakeRows(r => [...r, { ...emptyIntake }])}><Plus className="w-4 h-4 mr-1" />Add</Button>
                </div>
                <div className="space-y-2">
                  {intakeRows.map((row, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2 items-center">
                      <Input type="time" value={row.time} onChange={e => setIntakeRows(r => r.map((x, idx) => idx === i ? { ...x, time: e.target.value } : x))} />
                      <Select value={row.type} onValueChange={v => setIntakeRows(r => r.map((x, idx) => idx === i ? { ...x, type: v } : x))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{INTAKE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input placeholder="Description" value={row.description} onChange={e => setIntakeRows(r => r.map((x, idx) => idx === i ? { ...x, description: e.target.value } : x))} />
                      <Input type="number" placeholder="Amount mL" value={row.amount || ''} onChange={e => setIntakeRows(r => r.map((x, idx) => idx === i ? { ...x, amount: parseFloat(e.target.value) || 0 } : x))} />
                      <Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => setIntakeRows(r => r.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                  <div className="text-right text-sm font-medium pt-1">Total: {intakeRows.reduce((s, r) => s + (r.amount || 0), 0)} mL</div>
                </div>
              </TabsContent>

              {/* Output Tab */}
              <TabsContent value="output" className="pt-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold flex items-center gap-1"><TrendingUp className="w-4 h-4 text-orange-500" />Fluid Output</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setOutputRows(r => [...r, { ...emptyOutput }])}><Plus className="w-4 h-4 mr-1" />Add</Button>
                </div>
                <div className="space-y-2">
                  {outputRows.map((row, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2 items-center">
                      <Input type="time" value={row.time} onChange={e => setOutputRows(r => r.map((x, idx) => idx === i ? { ...x, time: e.target.value } : x))} />
                      <Select value={row.type} onValueChange={v => setOutputRows(r => r.map((x, idx) => idx === i ? { ...x, type: v } : x))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{OUTPUT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input type="number" placeholder="Amount mL" value={row.amount || ''} onChange={e => setOutputRows(r => r.map((x, idx) => idx === i ? { ...x, amount: parseFloat(e.target.value) || 0 } : x))} />
                      <Input placeholder="Characteristics" value={row.characteristics || ''} onChange={e => setOutputRows(r => r.map((x, idx) => idx === i ? { ...x, characteristics: e.target.value } : x))} />
                      <Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => setOutputRows(r => r.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                  <div className="text-right text-sm font-medium pt-1">Total: {outputRows.reduce((s, r) => s + (r.amount || 0), 0)} mL</div>
                </div>
              </TabsContent>

              {/* Assessment Tab */}
              <TabsContent value="assessment" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Consciousness Level</Label><Input value={form.consciousness_level} onChange={e => setForm(f => ({ ...f, consciousness_level: e.target.value }))} placeholder="e.g. Alert and oriented x3, GCS 15" /></div>
                  <div><Label>Pain Score (0–10)</Label>
                    <Select value={form.pain_score} onValueChange={v => setForm(f => ({ ...f, pain_score: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select score" /></SelectTrigger>
                      <SelectContent>{Array.from({ length: 11 }, (_, i) => <SelectItem key={i} value={String(i)}>{i} — {i === 0 ? 'No pain' : i <= 3 ? 'Mild' : i <= 6 ? 'Moderate' : 'Severe'}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2"><Label>Mobility Status</Label><Input value={form.mobility_status} onChange={e => setForm(f => ({ ...f, mobility_status: e.target.value }))} placeholder="e.g. Ambulating independently, Bed-bound" /></div>
                  <div className="col-span-2"><Label>Notes / Observations</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} placeholder="Additional clinical observations…" /></div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Save Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewRecord} onOpenChange={() => setViewRecord(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Monitoring Record Details</DialogTitle></DialogHeader>
          {viewRecord && (
            <div className="space-y-4 py-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-muted-foreground">Patient:</span> <span className="font-medium">{viewRecord.patient_name || viewRecord.patient_id}</span></div>
                <div><span className="text-muted-foreground">Type:</span> <Badge className={typeStyles[viewRecord.monitoring_type] || ''}>{viewRecord.monitoring_type}</Badge></div>
                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{viewRecord.monitoring_date} {viewRecord.monitoring_time}</span></div>
                <div><span className="text-muted-foreground">Recorded by:</span> <span className="font-medium">{viewRecord.recorded_by_name || viewRecord.recorded_by}</span></div>
              </div>
              {viewRecord.vital_signs && Object.values(viewRecord.vital_signs).some(v => v) && (
                <>
                  <Separator /><p className="font-semibold">Vital Signs</p>
                  <div className="grid grid-cols-3 gap-2 bg-muted/30 rounded p-3">
                    {viewRecord.vital_signs.temperature && <div>🌡 <span className="font-medium">{viewRecord.vital_signs.temperature}°C</span></div>}
                    {viewRecord.vital_signs.pulse && <div>❤️ <span className="font-medium">{viewRecord.vital_signs.pulse} bpm</span></div>}
                    {viewRecord.vital_signs.blood_pressure_systolic && <div>💉 <span className="font-medium">{viewRecord.vital_signs.blood_pressure_systolic}/{viewRecord.vital_signs.blood_pressure_diastolic} mmHg</span></div>}
                    {viewRecord.vital_signs.respiratory_rate && <div>💨 <span className="font-medium">{viewRecord.vital_signs.respiratory_rate}/min</span></div>}
                    {viewRecord.vital_signs.oxygen_saturation && <div>🫁 <span className="font-medium">SpO₂ {viewRecord.vital_signs.oxygen_saturation}%</span></div>}
                    {viewRecord.vital_signs.blood_glucose && <div>🩸 <span className="font-medium">{viewRecord.vital_signs.blood_glucose} mg/dL</span></div>}
                  </div>
                </>
              )}
              {(viewRecord.intake_records?.length || viewRecord.output_records?.length) ? (
                <>
                  <Separator /><p className="font-semibold">Fluid Balance</p>
                  <div className="grid grid-cols-3 gap-4 text-center bg-muted/30 rounded p-3">
                    <div><p className="text-muted-foreground text-xs">Intake</p><p className="text-lg font-bold text-blue-600">{totalIntake(viewRecord.intake_records || [])} mL</p></div>
                    <div><p className="text-muted-foreground text-xs">Output</p><p className="text-lg font-bold text-orange-600">{totalOutput(viewRecord.output_records || [])} mL</p></div>
                    <div><p className="text-muted-foreground text-xs">Balance</p>
                      <p className={`text-lg font-bold ${totalIntake(viewRecord.intake_records || []) - totalOutput(viewRecord.output_records || []) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {totalIntake(viewRecord.intake_records || []) - totalOutput(viewRecord.output_records || [])} mL
                      </p>
                    </div>
                  </div>
                </>
              ) : null}
              {viewRecord.pain_score !== undefined && <div><span className="text-muted-foreground">Pain Score:</span> <span className="font-bold">{viewRecord.pain_score}/10</span></div>}
              {viewRecord.consciousness_level && <div><span className="text-muted-foreground">Consciousness:</span> <span>{viewRecord.consciousness_level}</span></div>}
              {viewRecord.mobility_status && <div><span className="text-muted-foreground">Mobility:</span> <span>{viewRecord.mobility_status}</span></div>}
              {viewRecord.notes && <div><p className="text-muted-foreground">Notes:</p><p className="mt-1">{viewRecord.notes}</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Monitoring Record?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
