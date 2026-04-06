import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { MessageSquare, Star, Send, ThumbsUp, ThumbsDown, Plus, Loader2, Search, Filter, Trash2, Edit, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { feedbackService, FeedbackItem, FeedbackStats } from "@/services/feedbackService";

const FEEDBACK_TYPES = ['Service', 'Staff', 'Facility', 'Food', 'Cleanliness', 'General'];
const FEEDBACK_STATUSES = ['Pending', 'Reviewed', 'Resolved', 'Archived'];

const Feedback = () => {
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [respondOpen, setRespondOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState<FeedbackItem | null>(null);
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [responseText, setResponseText] = useState("");
  const [formRating, setFormRating] = useState(5);
  const [form, setForm] = useState({
    feedback_type: "General",
    comment: "",
    department: "",
    is_anonymous: false,
    status: "Pending",
  });
  const { toast } = useToast();

  useEffect(() => { fetchData(); }, [filterType, filterStatus]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 50 };
      if (filterType && filterType !== 'all') params.feedback_type = filterType;
      if (filterStatus && filterStatus !== 'all') params.status = filterStatus;
      const [listRes, statsRes] = await Promise.all([
        feedbackService.getAll(params),
        feedbackService.getStats(),
      ]);
      setFeedbackList(listRes.data || []);
      setStats(statsRes);
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message || "Failed to load feedback", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingFeedback(null);
    setForm({ feedback_type: "General", comment: "", department: "", is_anonymous: false, status: "Pending" });
    setFormRating(5);
    setDialogOpen(true);
  };

  const openEdit = (fb: FeedbackItem) => {
    setEditingFeedback(fb);
    setForm({
      feedback_type: fb.feedback_type,
      comment: fb.comment || "",
      department: fb.department || "",
      is_anonymous: fb.is_anonymous || false,
      status: fb.status,
    });
    setFormRating(fb.rating);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = { ...form, rating: formRating };
      if (editingFeedback) {
        await feedbackService.update(editingFeedback.id, payload);
        toast({ title: "Success", description: "Feedback updated successfully" });
      } else {
        await feedbackService.create(payload);
        toast({ title: "Success", description: "Feedback submitted successfully" });
      }
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message || "Failed to save feedback", variant: "destructive" });
    }
  };

  const handleRespond = async () => {
    if (!selectedFeedback || !responseText) return;
    try {
      await feedbackService.respond(selectedFeedback.id, { response: responseText });
      toast({ title: "Success", description: "Response submitted" });
      setRespondOpen(false);
      setResponseText("");
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to respond", variant: "destructive" });
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await feedbackService.update(id, { status: newStatus });
      toast({ title: "Success", description: `Status updated to ${newStatus}` });
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await feedbackService.delete(id);
      toast({ title: "Success", description: "Feedback deleted" });
      fetchData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const filtered = feedbackList.filter(
    (f) => f.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderStars = (rating: number, interactive = false, onChange?: (r: number) => void) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${interactive ? 'cursor-pointer' : ''} ${i <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
          onClick={() => interactive && onChange?.(i)}
        />
      ))}
    </div>
  );

  const statusVariant = (s: string) => {
    switch (s) {
      case 'Resolved': return 'default';
      case 'Reviewed': return 'secondary';
      case 'Archived': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <AdminLayout title="Feedback" subtitle="Patient feedback and satisfaction tracking">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Feedback</p>
                <p className="text-3xl font-bold">{stats?.overall.total || 0}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Rating</p>
                <p className="text-3xl font-bold">{stats?.overall.avg_rating || '0.0'}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Positive</p>
                <p className="text-3xl font-bold text-green-600">{stats?.overall.positive_percent || 0}%</p>
              </div>
              <ThumbsUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Negative</p>
                <p className="text-3xl font-bold text-red-600">{stats?.overall.negative_percent || 0}%</p>
              </div>
              <ThumbsDown className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex gap-3 items-center flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search feedback..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[150px]"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="All Types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {FEEDBACK_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {FEEDBACK_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button className="gap-2" onClick={openCreate}>
          <Plus className="w-4 h-4" /> New Feedback
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((fb) => (
                  <TableRow key={fb.id}>
                    <TableCell className="font-medium">{fb.is_anonymous ? 'Anonymous' : (fb.patient_name || 'N/A')}</TableCell>
                    <TableCell><Badge variant="secondary">{fb.feedback_type}</Badge></TableCell>
                    <TableCell>{renderStars(fb.rating)}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{fb.comment}</TableCell>
                    <TableCell>{fb.department || 'N/A'}</TableCell>
                    <TableCell>
                      <Select value={fb.status} onValueChange={(v) => handleStatusChange(fb.id, v)}>
                        <SelectTrigger className="h-7 w-[110px] text-xs">
                          <Badge variant={statusVariant(fb.status) as any} className="text-xs">{fb.status}</Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {FEEDBACK_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm">{new Date(fb.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => { setSelectedFeedback(fb); setViewOpen(true); }}>
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => openEdit(fb)}>
                          <Edit className="w-3 h-3" />
                        </Button>
                        {fb.status === 'Pending' && (
                          <Button size="sm" variant="outline" onClick={() => { setSelectedFeedback(fb); setResponseText(""); setRespondOpen(true); }}>
                            <Send className="w-3 h-3" />
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDelete(fb.id)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No feedback found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingFeedback ? 'Edit Feedback' : 'Submit New Feedback'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Feedback Type *</Label>
              <Select value={form.feedback_type} onValueChange={(v) => setForm({ ...form, feedback_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FEEDBACK_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Rating *</Label>
              {renderStars(formRating, true, setFormRating)}
            </div>
            <div>
              <Label>Department</Label>
              <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Emergency, OPD, Ward A" />
            </div>
            <div>
              <Label>Comment</Label>
              <Textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Enter feedback details..." rows={4} />
            </div>
            {editingFeedback && (
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FEEDBACK_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="anonymous" checked={form.is_anonymous} onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })} />
              <Label htmlFor="anonymous">Submit Anonymously</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingFeedback ? 'Update' : 'Submit'} Feedback</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Respond Dialog */}
      <Dialog open={respondOpen} onOpenChange={setRespondOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Respond to Feedback</DialogTitle></DialogHeader>
          {selectedFeedback && (
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-md">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{selectedFeedback.patient_name || 'Anonymous'}</span>
                  {renderStars(selectedFeedback.rating)}
                </div>
                <p className="text-sm">{selectedFeedback.comment}</p>
              </div>
              <div>
                <Label>Your Response *</Label>
                <Textarea value={responseText} onChange={(e) => setResponseText(e.target.value)} placeholder="Enter your response..." rows={4} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRespondOpen(false)}>Cancel</Button>
            <Button onClick={handleRespond} className="gap-2"><Send className="w-4 h-4" /> Send Response</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Feedback Details</DialogTitle></DialogHeader>
          {selectedFeedback && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-muted-foreground text-xs">Patient</Label><p className="font-medium">{selectedFeedback.is_anonymous ? 'Anonymous' : (selectedFeedback.patient_name || 'N/A')}</p></div>
                <div><Label className="text-muted-foreground text-xs">Type</Label><p><Badge variant="secondary">{selectedFeedback.feedback_type}</Badge></p></div>
                <div><Label className="text-muted-foreground text-xs">Rating</Label>{renderStars(selectedFeedback.rating)}</div>
                <div><Label className="text-muted-foreground text-xs">Department</Label><p>{selectedFeedback.department || 'N/A'}</p></div>
                <div><Label className="text-muted-foreground text-xs">Status</Label><p><Badge variant={statusVariant(selectedFeedback.status) as any}>{selectedFeedback.status}</Badge></p></div>
                <div><Label className="text-muted-foreground text-xs">Date</Label><p>{new Date(selectedFeedback.created_at).toLocaleDateString()}</p></div>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Comment</Label>
                <div className="bg-muted p-3 rounded-md mt-1"><p className="text-sm">{selectedFeedback.comment || 'No comment'}</p></div>
              </div>
              {selectedFeedback.response && (
                <div>
                  <Label className="text-muted-foreground text-xs">Response</Label>
                  <div className="bg-blue-50 p-3 rounded-md mt-1 border border-blue-200">
                    <p className="text-sm">{selectedFeedback.response}</p>
                    {selectedFeedback.responded_at && (
                      <p className="text-xs text-muted-foreground mt-1">Responded: {new Date(selectedFeedback.responded_at).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
            {selectedFeedback && selectedFeedback.status === 'Pending' && (
              <Button onClick={() => { setViewOpen(false); setResponseText(""); setRespondOpen(true); }} className="gap-2">
                <Send className="w-4 h-4" /> Respond
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Feedback;
