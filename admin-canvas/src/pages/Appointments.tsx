import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, Filter, MoreVertical, Edit, CheckCircle, XCircle, Clock, Trash2, Loader2 } from "lucide-react";
import { AppointmentFormDialog } from "@/components/forms/AppointmentFormDialog";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { appointmentService, Appointment } from "@/services/appointmentService";

const statusStyles: Record<string, string> = {
  Scheduled: "bg-info/10 text-info border-info/20",
  Confirmed: "bg-success/10 text-success border-success/20",
  Completed: "bg-muted text-muted-foreground border-border",
  Cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  "No Show": "bg-destructive/10 text-destructive border-destructive/20",
};

const statusIcons: Record<string, any> = {
  Scheduled: Clock,
  Confirmed: CheckCircle,
  Completed: CheckCircle,
  Cancelled: XCircle,
  "In Progress": Clock,
  "No Show": XCircle,
};

const Appointments = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await appointmentService.getAll({ limit: 100 });
      setAppointments(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load appointments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      a.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.doctor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.appointment_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = async (data: any) => {
    try {
      if (data.id) {
        await appointmentService.update(data.id, data);
        toast({ title: "Appointment Updated", description: "Appointment has been updated." });
      } else {
        await appointmentService.create(data);
        toast({ title: "Appointment Created", description: "New appointment has been scheduled." });
      }
      fetchAppointments();
      setSelectedAppointment(null);
      setFormOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save appointment",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (selectedAppointment) {
      try {
        await appointmentService.cancel(selectedAppointment.id);
        toast({ title: "Appointment Cancelled", description: "Appointment has been removed.", variant: "destructive" });
        fetchAppointments();
        setSelectedAppointment(null);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.response?.data?.message || "Failed to cancel appointment",
          variant: "destructive",
        });
      }
    }
    setDeleteOpen(false);
  };

  const markComplete = async (apt: Appointment) => {
    try {
      await appointmentService.updateStatus(apt.id, "Completed");
      toast({ title: "Appointment Completed", description: `Appointment marked as complete.` });
      fetchAppointments();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    return `${h > 12 ? h - 12 : h}:${minutes} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  return (
    <AdminLayout title="Appointments" subtitle="Manage patient appointments and schedules">
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search appointments..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        <Button className="gap-2" onClick={() => { setSelectedAppointment(null); setFormOpen(true); }}>
          <Plus className="w-4 h-4" />
          New Appointment
        </Button>
      </div>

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
                  <TableHead>ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAppointments.map((apt) => {
                  const StatusIcon = statusIcons[apt.status] || Clock;
                  return (
                    <TableRow key={apt.id} className="group">
                      <TableCell className="font-mono text-sm">{apt.appointment_id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {apt.patient_name?.split(" ").map((n) => n[0]).join("").substring(0, 2) || 'P'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{apt.patient_name || 'Unknown'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{apt.doctor_name || 'Unassigned'}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{formatDate(apt.appointment_date)}</p>
                          <p className="text-sm text-muted-foreground">{formatTime(apt.appointment_time)}</p>
                        </div>
                      </TableCell>
                      <TableCell>{apt.type || 'Consultation'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`gap-1 ${statusStyles[apt.status] || ''}`}>
                          <StatusIcon className="w-3 h-3" />
                          {apt.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="gap-2" onClick={() => { setSelectedAppointment(apt); setFormOpen(true); }}>
                              <Edit className="w-4 h-4" /> Edit
                            </DropdownMenuItem>
                            {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                              <DropdownMenuItem className="gap-2" onClick={() => markComplete(apt)}>
                                <CheckCircle className="w-4 h-4" /> Mark Complete
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="gap-2 text-destructive" onClick={() => { setSelectedAppointment(apt); setDeleteOpen(true); }}>
                              <Trash2 className="w-4 h-4" /> Cancel
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredAppointments.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No appointments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AppointmentFormDialog open={formOpen} onOpenChange={setFormOpen} appointment={selectedAppointment} onSave={handleSave} />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Cancel Appointment"
        description={`Cancel this appointment?`}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default Appointments;
