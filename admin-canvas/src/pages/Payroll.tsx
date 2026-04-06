import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { payrollService, PayrollRecord, SalaryStructure } from "@/services/payrollService";
import api from "@/services/api";
import {
    DollarSign, Users, TrendingUp, FileText, Plus, Eye, CheckCircle2,
    CreditCard, Loader2, Search, RefreshCw, AlertCircle, Wallet, Building2,
    ChevronDown, Download, ListChecks
} from "lucide-react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const statusColor: Record<string, string> = {
    Draft: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Approved: "bg-blue-100 text-blue-800 border-blue-200",
    Paid: "bg-green-100 text-green-800 border-green-200",
    Cancelled: "bg-red-100 text-red-800 border-red-200",
};

const fmt = (n: any) => Number(n || 0).toLocaleString('en-ET', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Payroll() {
    const { toast } = useToast();
    const [tab, setTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);
    const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
    const [structures, setStructures] = useState<SalaryStructure[]>([]);
    const [staffList, setStaffList] = useState<any[]>([]);

    // Filters
    const [filterMonth, setFilterMonth] = useState(String(new Date().getMonth() + 1));
    const [filterYear, setFilterYear] = useState(String(new Date().getFullYear()));
    const [filterStatus, setFilterStatus] = useState("all");
    const [search, setSearch] = useState("");

    // Dialogs
    const [showGenerateDialog, setShowGenerateDialog] = useState(false);
    const [showSalaryDialog, setShowSalaryDialog] = useState(false);
    const [showPayslipDialog, setShowPayslipDialog] = useState(false);
    const [showPayDialog, setShowPayDialog] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);
    const [selectedStructure, setSelectedStructure] = useState<SalaryStructure | null>(null);

    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);

    // Generate form
    const [genForm, setGenForm] = useState({ staff_id: "", month: String(new Date().getMonth() + 1), year: String(new Date().getFullYear()), overtime_hours: "0", absent_days: "0", notes: "" });
    // Salary structure form
    const [salaryForm, setSalaryForm] = useState<any>({ staff_id: "", basic_salary: "", housing_allowance: "0", transport_allowance: "0", medical_allowance: "0", bank_name: "", account_number: "", account_name: "" });
    // Payment form
    const [payForm, setPayForm] = useState({ payment_date: new Date().toISOString().split('T')[0], payment_method: "Bank Transfer", payment_reference: "" });

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [statsRes, payrollRes, structuresRes, staffRes] = await Promise.all([
                payrollService.getStats(Number(filterYear)),
                payrollService.getAll({ month: filterMonth !== 'all' ? filterMonth : undefined, year: filterYear, status: filterStatus !== 'all' ? filterStatus : undefined, search: search || undefined }),
                payrollService.getAllSalaryStructures(),
                api.get('/staff', { params: { limit: 200 } }),
            ]);
            setStats(statsRes?.data || null);
            setPayrolls(payrollRes?.data?.data || []);
            setStructures(structuresRes?.data || []);
            setStaffList(staffRes?.data?.data?.data || staffRes?.data?.data || []);
        } catch { toast({ title: "Error", description: "Failed to load payroll data", variant: "destructive" }); }
        finally { setLoading(false); }
    }, [filterMonth, filterYear, filterStatus, search]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handleGenerate = async () => {
        if (!genForm.staff_id || !genForm.month || !genForm.year) {
            toast({ title: "Error", description: "Staff, month, and year are required", variant: "destructive" }); return;
        }
        setGenerating(true);
        try {
            await payrollService.generate({ staff_id: genForm.staff_id, month: Number(genForm.month), year: Number(genForm.year), overtime_hours: Number(genForm.overtime_hours), absent_days: Number(genForm.absent_days), notes: genForm.notes });
            toast({ title: "✅ Payroll Generated", description: "Payslip has been generated successfully" });
            setShowGenerateDialog(false);
            fetchAll();
        } catch (e: any) {
            toast({ title: "Error", description: e?.response?.data?.message || e.message, variant: "destructive" });
        } finally { setGenerating(false); }
    };

    const handleBulkGenerate = async () => {
        if (!filterMonth || filterMonth === 'all' || !filterYear) { toast({ title: "Select a month and year first", variant: "destructive" }); return; }
        setGenerating(true);
        try {
            const res = await payrollService.bulkGenerate(Number(filterMonth), Number(filterYear));
            const success = (res?.data || []).filter((r: any) => r.success).length;
            const fail = (res?.data || []).filter((r: any) => !r.success).length;
            toast({ title: "Bulk Generation Done", description: `✅ ${success} generated, ⚠️ ${fail} skipped` });
            fetchAll();
        } catch { toast({ title: "Error", description: "Bulk generation failed", variant: "destructive" }); }
        finally { setGenerating(false); }
    };

    const handleApprove = async (id: string) => {
        try {
            await payrollService.approve(id);
            toast({ title: "✅ Approved" });
            fetchAll();
        } catch { toast({ title: "Error", description: "Approval failed", variant: "destructive" }); }
    };

    const handleMarkPaid = async () => {
        if (!selectedRecord) return;
        setSaving(true);
        try {
            await payrollService.markPaid(selectedRecord.id, payForm);
            toast({ title: "✅ Marked as Paid" });
            setShowPayDialog(false);
            fetchAll();
        } catch { toast({ title: "Error", description: "Failed to mark as paid", variant: "destructive" }); }
        finally { setSaving(false); }
    };

    const handleSaveSalary = async () => {
        if (!salaryForm.staff_id || !salaryForm.basic_salary) {
            toast({ title: "Staff and basic salary are required", variant: "destructive" }); return;
        }
        setSaving(true);
        try {
            await payrollService.setSalaryStructure(salaryForm.staff_id, salaryForm);
            toast({ title: "✅ Salary Structure Saved" });
            setShowSalaryDialog(false);
            fetchAll();
        } catch { toast({ title: "Error", description: "Failed to save salary structure", variant: "destructive" }); }
        finally { setSaving(false); }
    };

    const openSalaryEdit = (s: SalaryStructure) => {
        setSalaryForm({ staff_id: s.staff_id, basic_salary: String(s.basic_salary), housing_allowance: String(s.housing_allowance), transport_allowance: String(s.transport_allowance), medical_allowance: String(s.medical_allowance), bank_name: s.bank_name || "", account_number: s.account_number || "", account_name: s.account_name || "" });
        setSelectedStructure(s);
        setShowSalaryDialog(true);
    };

    const years = Array.from({ length: 5 }, (_, i) => String(new Date().getFullYear() - i));

    return (
        <AdminLayout title="Payroll Management" subtitle="Staff salary, payslips, and payment processing">
            {/* ---- STAT CARDS ---- */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: "Monthly Net Payroll", value: `ETB ${fmt(stats?.monthly?.net)}`, icon: DollarSign, color: "text-green-500", sub: `${stats?.monthly?.count || 0} staff` },
                    { label: "Total Annual Gross", value: `ETB ${fmt(stats?.overall?.total_gross)}`, icon: TrendingUp, color: "text-blue-500", sub: `Year ${filterYear}` },
                    { label: "Total Tax (Annual)", value: `ETB ${fmt(stats?.overall?.total_tax)}`, icon: FileText, color: "text-orange-500", sub: "Income tax withheld" },
                    { label: "Staff with Salary", value: stats?.staffWithSalary || 0, icon: Users, color: "text-purple-500", sub: "Active staff" },
                ].map((c) => (
                    <Card key={c.label}>
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-sm text-muted-foreground">{c.label}</p>
                                <c.icon className={`w-5 h-5 ${c.color}`} />
                            </div>
                            <p className="text-2xl font-bold">{c.value}</p>
                            <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Tabs value={tab} onValueChange={setTab} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <TabsList>
                        <TabsTrigger value="overview">Payroll Records</TabsTrigger>
                        <TabsTrigger value="salary">Salary Structures</TabsTrigger>
                    </TabsList>
                    <div className="flex gap-2 flex-wrap">
                        <Button variant="outline" size="sm" className="gap-2" onClick={fetchAll}>
                            <RefreshCw className="w-4 h-4" /> Refresh
                        </Button>
                        {tab === "salary" && (
                            <Button size="sm" className="gap-2" onClick={() => { setSalaryForm({ staff_id: "", basic_salary: "", housing_allowance: "0", transport_allowance: "0", medical_allowance: "0", bank_name: "", account_number: "", account_name: "" }); setSelectedStructure(null); setShowSalaryDialog(true); }}>
                                <Plus className="w-4 h-4" /> Set Salary
                            </Button>
                        )}
                        {tab === "overview" && (
                            <>
                                <Button variant="outline" size="sm" className="gap-2" onClick={handleBulkGenerate} disabled={generating}>
                                    {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ListChecks className="w-4 h-4" />} Bulk Generate
                                </Button>
                                <Button size="sm" className="gap-2" onClick={() => setShowGenerateDialog(true)}>
                                    <Plus className="w-4 h-4" /> Generate Payslip
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* ---- PAYROLL RECORDS ---- */}
                <TabsContent value="overview">
                    {/* Filters */}
                    <Card className="mb-4">
                        <CardContent className="p-4">
                            <div className="flex flex-wrap gap-3">
                                <div className="relative flex-1 min-w-40">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input placeholder="Search staff..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
                                </div>
                                <Select value={filterMonth} onValueChange={setFilterMonth}>
                                    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Months</SelectItem>
                                        {MONTHS.map((m, i) => <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Select value={filterYear} onValueChange={setFilterYear}>
                                    <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                                    <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                                </Select>
                                <Select value={filterStatus} onValueChange={setFilterStatus}>
                                    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        {["Draft", "Approved", "Paid", "Cancelled"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-0">
                            {loading ? (
                                <div className="flex items-center justify-center h-48"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
                            ) : payrolls.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                                    <AlertCircle className="w-10 h-10 mb-2 opacity-30" />
                                    <p>No payroll records found</p>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Payroll #</TableHead>
                                            <TableHead>Staff</TableHead>
                                            <TableHead>Period</TableHead>
                                            <TableHead className="text-right">Gross</TableHead>
                                            <TableHead className="text-right">Deductions</TableHead>
                                            <TableHead className="text-right">Net Pay</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {payrolls.map((p) => (
                                            <TableRow key={p.id} className="hover:bg-muted/30">
                                                <TableCell className="font-mono text-xs">{p.payroll_number}</TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium text-sm">{p.staff_name}</p>
                                                        <p className="text-xs text-muted-foreground">{p.role} · {p.department_name}</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm">{MONTHS[p.pay_period_month - 1]} {p.pay_period_year}</TableCell>
                                                <TableCell className="text-right font-medium">ETB {fmt(p.gross_salary)}</TableCell>
                                                <TableCell className="text-right text-red-600">-ETB {fmt(p.total_deductions)}</TableCell>
                                                <TableCell className="text-right font-bold text-green-700">ETB {fmt(p.net_salary)}</TableCell>
                                                <TableCell>
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusColor[p.status]}`}>
                                                        {p.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex gap-1 justify-end">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedRecord(p); setShowPayslipDialog(true); }}>
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                        {p.status === 'Draft' && (
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600" title="Approve" onClick={() => handleApprove(p.id)}>
                                                                <CheckCircle2 className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                        {p.status === 'Approved' && (
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600" title="Mark Paid" onClick={() => { setSelectedRecord(p); setShowPayDialog(true); }}>
                                                                <CreditCard className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ---- SALARY STRUCTURES ---- */}
                <TabsContent value="salary">
                    <Card>
                        <CardContent className="p-0">
                            {structures.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                                    <Wallet className="w-10 h-10 mb-2 opacity-30" />
                                    <p>No salary structures defined</p>
                                    <p className="text-xs mt-1">Click "Set Salary" to configure staff salaries</p>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Staff</TableHead>
                                            <TableHead>Role / Dept</TableHead>
                                            <TableHead className="text-right">Basic</TableHead>
                                            <TableHead className="text-right">Housing</TableHead>
                                            <TableHead className="text-right">Transport</TableHead>
                                            <TableHead className="text-right">Total Package</TableHead>
                                            <TableHead>Bank</TableHead>
                                            <TableHead className="text-right">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {structures.map((s) => {
                                            const total = Number(s.basic_salary) + Number(s.housing_allowance) + Number(s.transport_allowance) + Number(s.medical_allowance);
                                            return (
                                                <TableRow key={s.id} className="hover:bg-muted/30">
                                                    <TableCell>
                                                        <p className="font-medium text-sm">{s.staff_name}</p>
                                                        <p className="text-xs text-muted-foreground">{s.staff_code}</p>
                                                    </TableCell>
                                                    <TableCell className="text-sm">
                                                        <p>{s.role}</p>
                                                        <p className="text-xs text-muted-foreground">{s.department_name}</p>
                                                    </TableCell>
                                                    <TableCell className="text-right">ETB {fmt(s.basic_salary)}</TableCell>
                                                    <TableCell className="text-right text-muted-foreground">ETB {fmt(s.housing_allowance)}</TableCell>
                                                    <TableCell className="text-right text-muted-foreground">ETB {fmt(s.transport_allowance)}</TableCell>
                                                    <TableCell className="text-right font-bold">ETB {fmt(total)}</TableCell>
                                                    <TableCell className="text-xs text-muted-foreground">{s.bank_name || "—"}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="sm" onClick={() => openSalaryEdit(s)}>Edit</Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* ---- GENERATE PAYSLIP DIALOG ---- */}
            <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
                <DialogContent className="max-w-md">
                    <DialogHeader><DialogTitle>Generate Payslip</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Staff Member *</Label>
                            <Select value={genForm.staff_id} onValueChange={v => setGenForm(p => ({ ...p, staff_id: v }))}>
                                <SelectTrigger><SelectValue placeholder="Select staff..." /></SelectTrigger>
                                <SelectContent>
                                    {staffList.map((s: any) => (
                                        <SelectItem key={s.id} value={s.id}>{s.name} — {s.role}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Month *</Label>
                                <Select value={genForm.month} onValueChange={v => setGenForm(p => ({ ...p, month: v }))}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>{MONTHS.map((m, i) => <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Year *</Label>
                                <Select value={genForm.year} onValueChange={v => setGenForm(p => ({ ...p, year: v }))}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Overtime Hours</Label>
                                <Input type="number" min="0" value={genForm.overtime_hours} onChange={e => setGenForm(p => ({ ...p, overtime_hours: e.target.value }))} />
                            </div>
                            <div className="space-y-2">
                                <Label>Absent Days</Label>
                                <Input type="number" min="0" value={genForm.absent_days} onChange={e => setGenForm(p => ({ ...p, absent_days: e.target.value }))} />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowGenerateDialog(false)}>Cancel</Button>
                        <Button onClick={handleGenerate} disabled={generating}>
                            {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Generate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ---- SET SALARY STRUCTURE DIALOG ---- */}
            <Dialog open={showSalaryDialog} onOpenChange={setShowSalaryDialog}>
                <DialogContent className="max-w-lg">
                    <DialogHeader><DialogTitle>{selectedStructure ? "Edit Salary Structure" : "Set Salary Structure"}</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        {!selectedStructure && (
                            <div className="space-y-2">
                                <Label>Staff Member *</Label>
                                <Select value={salaryForm.staff_id} onValueChange={v => setSalaryForm((p: any) => ({ ...p, staff_id: v }))}>
                                    <SelectTrigger><SelectValue placeholder="Select staff..." /></SelectTrigger>
                                    <SelectContent>{staffList.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name} — {s.role}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label>Basic Salary (ETB) *</Label>
                            <Input type="number" min="0" value={salaryForm.basic_salary} onChange={e => setSalaryForm((p: any) => ({ ...p, basic_salary: e.target.value }))} />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {[["Housing Allowance", "housing_allowance"], ["Transport Allowance", "transport_allowance"], ["Medical Allowance", "medical_allowance"]].map(([label, key]) => (
                                <div key={key} className="space-y-2">
                                    <Label className="text-xs">{label}</Label>
                                    <Input type="number" min="0" value={salaryForm[key]} onChange={e => setSalaryForm((p: any) => ({ ...p, [key]: e.target.value }))} />
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {[["Bank Name", "bank_name"], ["Account Number", "account_number"], ["Account Name", "account_name"]].map(([label, key]) => (
                                <div key={key} className="space-y-2">
                                    <Label className="text-xs">{label}</Label>
                                    <Input value={salaryForm[key]} onChange={e => setSalaryForm((p: any) => ({ ...p, [key]: e.target.value }))} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowSalaryDialog(false)}>Cancel</Button>
                        <Button onClick={handleSaveSalary} disabled={saving}>
                            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ---- PAYSLIP VIEW DIALOG ---- */}
            <Dialog open={showPayslipDialog} onOpenChange={setShowPayslipDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <FileText className="w-5 h-5" /> Payslip — {selectedRecord?.payroll_number}
                        </DialogTitle>
                    </DialogHeader>
                    {selectedRecord && (
                        <div className="space-y-4 text-sm">
                            {/* Header info */}
                            <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                                <div>
                                    <p className="font-semibold text-base">{selectedRecord.staff_name}</p>
                                    <p className="text-muted-foreground">{selectedRecord.role} · {selectedRecord.department_name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">{MONTHS[(selectedRecord.pay_period_month || 1) - 1]} {selectedRecord.pay_period_year}</p>
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusColor[selectedRecord.status]}`}>{selectedRecord.status}</span>
                                </div>
                            </div>
                            {/* Earnings */}
                            <div>
                                <p className="font-semibold mb-2 text-green-700">Earnings</p>
                                <div className="space-y-1">
                                    {[["Basic Salary", selectedRecord.basic_salary], ["Housing Allowance", selectedRecord.housing_allowance], ["Transport Allowance", selectedRecord.transport_allowance], ["Medical Allowance", selectedRecord.medical_allowance], ["Overtime", selectedRecord.overtime_amount], ["Other Allowances", selectedRecord.other_allowances]].map(([label, val]) => Number(val) > 0 ? (
                                        <div key={label as string} className="flex justify-between py-1 border-b border-dashed">
                                            <span className="text-muted-foreground">{label}</span>
                                            <span>ETB {fmt(val)}</span>
                                        </div>
                                    ) : null)}
                                    <div className="flex justify-between py-1 font-bold text-green-700">
                                        <span>Gross Salary</span><span>ETB {fmt(selectedRecord.gross_salary)}</span>
                                    </div>
                                </div>
                            </div>
                            {/* Deductions */}
                            <div>
                                <p className="font-semibold mb-2 text-red-600">Deductions</p>
                                <div className="space-y-1">
                                    {[["Income Tax", selectedRecord.income_tax], ["Pension (Employee 7%)", selectedRecord.pension_employee], ["Other Deductions", selectedRecord.other_deductions]].map(([label, val]) => Number(val) > 0 ? (
                                        <div key={label as string} className="flex justify-between py-1 border-b border-dashed">
                                            <span className="text-muted-foreground">{label}</span>
                                            <span className="text-red-600">-ETB {fmt(val)}</span>
                                        </div>
                                    ) : null)}
                                    <div className="flex justify-between py-1 font-bold text-red-600">
                                        <span>Total Deductions</span><span>-ETB {fmt(selectedRecord.total_deductions)}</span>
                                    </div>
                                </div>
                            </div>
                            {/* Net Pay */}
                            <div className="flex justify-between py-3 px-4 bg-primary/10 rounded-lg font-bold text-lg">
                                <span>Net Pay</span>
                                <span className="text-primary">ETB {fmt(selectedRecord.net_salary)}</span>
                            </div>
                            {/* Employer Pension Note */}
                            <p className="text-xs text-muted-foreground text-center">
                                Employer pension contribution (11%): ETB {fmt(selectedRecord.pension_employer)} — not deducted from salary
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* ---- MARK PAID DIALOG ---- */}
            <Dialog open={showPayDialog} onOpenChange={setShowPayDialog}>
                <DialogContent className="max-w-md">
                    <DialogHeader><DialogTitle>Mark Payroll as Paid</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        <div className="p-3 bg-muted/30 rounded-lg text-sm">
                            <p className="font-medium">{selectedRecord?.staff_name}</p>
                            <p className="text-muted-foreground">Net Pay: <span className="font-bold text-green-700">ETB {fmt(selectedRecord?.net_salary)}</span></p>
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Date</Label>
                            <Input type="date" value={payForm.payment_date} onChange={e => setPayForm(p => ({ ...p, payment_date: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Method</Label>
                            <Select value={payForm.payment_method} onValueChange={v => setPayForm(p => ({ ...p, payment_method: v }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {["Bank Transfer", "Cash", "Cheque", "Mobile Money"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Reference</Label>
                            <Input placeholder="Transaction ID, receipt number..." value={payForm.payment_reference} onChange={e => setPayForm(p => ({ ...p, payment_reference: e.target.value }))} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowPayDialog(false)}>Cancel</Button>
                        <Button onClick={handleMarkPaid} disabled={saving} className="bg-green-600 hover:bg-green-700">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />} Confirm Payment
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
