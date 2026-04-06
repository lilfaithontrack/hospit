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
import { Plus, Search, Filter, MoreVertical, Eye, Edit, Trash2, Loader2, Clock } from "lucide-react";
import { DoctorFormDialog } from "@/components/forms/DoctorFormDialog";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { doctorService, Doctor } from "@/services/doctorService";

const statusStyles: Record<string, string> = {
  Available: "bg-success/10 text-success border-success/20",
  "In Surgery": "bg-warning/10 text-warning border-warning/20",
  "On Leave": "bg-muted text-muted-foreground border-border",
  Busy: "bg-destructive/10 text-destructive border-destructive/20",
};

const Doctors = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await doctorService.getAll({ limit: 100 });
      setDoctors(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load doctors",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(
    (d) =>
      d.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.doctor_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = async (doctorData: any) => {
    try {
      if (doctorData.id) {
        await doctorService.update(doctorData.id, doctorData);
        toast({ title: "Doctor Updated", description: `${doctorData.name} has been updated.` });
      } else {
        await doctorService.create(doctorData);
        toast({ title: "Doctor Added", description: `${doctorData.name} has been added.` });
      }
      fetchDoctors();
      setSelectedDoctor(null);
      setFormOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save doctor",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (selectedDoctor) {
      try {
        await doctorService.delete(selectedDoctor.id);
        toast({ title: "Doctor Removed", description: `${selectedDoctor.name} has been removed.`, variant: "destructive" });
        fetchDoctors();
        setSelectedDoctor(null);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.response?.data?.message || "Failed to delete doctor",
          variant: "destructive",
        });
      }
    }
    setDeleteOpen(false);
  };

  return (
    <AdminLayout title="Doctors" subtitle="Manage doctor profiles and schedules">
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search doctors..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        <Button className="gap-2" onClick={() => { setSelectedDoctor(null); setFormOpen(true); }}>
          <Plus className="w-4 h-4" />
          Add Doctor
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
                  <TableHead>Doctor ID</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Specialization</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDoctors.map((doctor) => (
                  <TableRow key={doctor.id} className="group">
                    <TableCell className="font-mono text-sm">{doctor.doctor_id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {doctor.name?.replace("Dr. ", "").split(" ").map((n) => n[0]).join("").substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{doctor.name}</p>
                          <p className="text-xs text-muted-foreground">{doctor.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{doctor.specialization}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{doctor.phone}</TableCell>
                    <TableCell>ETB {doctor.consultation_fee || 0}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[doctor.status] || statusStyles.Available}>
                        {doctor.status}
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
                          <DropdownMenuItem className="gap-2" onClick={() => window.location.href = `/doctors/${doctor.id}`}>
                            <Eye className="w-4 h-4" /> View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => {
                            // Navigate to shifts filtered by this doctor
                            // ideally this would open a dialog or navigate to shift management with filter
                            window.location.href = `/shifts?staff_id=${doctor.id}`;
                          }}>
                            <Clock className="w-4 h-4" /> View Shifts
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => { setSelectedDoctor(doctor); setFormOpen(true); }}>
                            <Edit className="w-4 h-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => { setSelectedDoctor(doctor); setDeleteOpen(true); }}>
                            <Trash2 className="w-4 h-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredDoctors.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No doctors found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DoctorFormDialog open={formOpen} onOpenChange={setFormOpen} doctor={selectedDoctor} onSave={handleSave} />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Remove Doctor"
        description={`Are you sure you want to remove ${selectedDoctor?.name}?`}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default Doctors;
