import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Clock, Users, Sun, Moon, Sunset, Plus, Calendar as CalendarIcon, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { shiftService, Shift } from "@/services/shiftService";
import { staffService } from "@/services/staffService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const ShiftManagement = () => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [assignForm, setAssignForm] = useState({
    staff_id: "",
    shift_type: "Morning",
    shift_date: new Date().toISOString().split('T')[0],
    start_time: "08:00",
    end_time: "16:00"
  });

  const { toast } = useToast();

  useEffect(() => {
    fetchData();
    fetchStaff();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await shiftService.getAll({ start_date: selectedDate, end_date: selectedDate });
      console.log('Fetched Shifts Data:', data);
      setShifts(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load shifts",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await staffService.getAll({ limit: 100 });
      setStaffList(response.data || []);
    } catch (error) {
      console.error("Failed to load staff list");
    }
  };

  const activeShifts = {
    Morning: shifts.filter(s => s.shift_type === 'Morning'),
    Afternoon: shifts.filter(s => s.shift_type === 'Afternoon'),
    Night: shifts.filter(s => s.shift_type === 'Night'),
    Rotating: shifts.filter(s => s.shift_type === 'Rotating'),
  };

  const shiftIcons: Record<string, any> = {
    Morning: Sun,
    Afternoon: Sunset,
    Night: Moon,
    Rotating: Clock,
  };

  const shiftColors: Record<string, string> = {
    Morning: 'bg-warning/10 text-warning border-warning/20',
    Afternoon: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Night: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    Rotating: 'bg-info/10 text-info border-info/20',
  };

  const handleAssignShift = async () => {
    if (!assignForm.staff_id) {
      toast({ title: "Error", description: "Please select a staff member", variant: "destructive" });
      return;
    }

    try {
      await shiftService.create({
        ...assignForm,
        end_time: assignForm.end_time + ":00", // Append seconds for Time type
        start_time: assignForm.start_time + ":00"
      } as any);
      toast({ title: "Success", description: "Shift assigned successfully" });
      setAssignDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to assign shift",
        variant: "destructive"
      });
    }
  };

  return (
    <AdminLayout title="Shift Management" subtitle="Manage staff shifts and schedules">

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-2 bg-white p-2 rounded-md border shadow-sm">
          <CalendarIcon className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Viewing Schedule For:</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setAssignForm({ ...assignForm, shift_date: e.target.value });
            }}
            className="border-none focus:ring-0 text-sm font-medium"
          />
        </div>
        <Button className="gap-2" onClick={() => setAssignDialogOpen(true)}>
          <Plus className="w-4 h-4" />
          Assign {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' })} Shift
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(activeShifts).map(([shift, members]) => {
          const Icon = shiftIcons[shift];
          return (
            <Card key={shift}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{shift} Shift</p>
                    <p className="text-3xl font-bold">{members.length}</p>
                  </div>
                  <Icon className="w-8 h-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(activeShifts).map(([shift, members]) => {
            const Icon = shiftIcons[shift];
            return (
              <Card key={shift} className="h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icon className="w-5 h-5" />
                    {shift} Shift
                    <Badge variant="secondary" className="ml-auto">{members.length} staff</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {members.length > 0 ? (
                    <div className="space-y-2">
                      {members.map((shiftItem) => (
                        <div key={shiftItem.id} className="flex justify-between items-center py-2 border-b last:border-0">
                          <div>
                            <p className="font-medium">{shiftItem.staff_name || 'Unknown Staff'}</p>
                            <div className="flex gap-2 text-xs text-muted-foreground">
                              <span>{shiftItem.staff_role}</span>
                              <span>•</span>
                              <span>{shiftItem.start_time.substring(0, 5)} - {shiftItem.end_time.substring(0, 5)}</span>
                            </div>
                          </div>
                          <Badge variant="outline" className={shiftColors[shift]}>
                            {shiftItem.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No staff assigned for {new Date(selectedDate).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Shift</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Staff Member</Label>
              <Select onValueChange={(v) => setAssignForm({ ...assignForm, staff_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select staff..." /></SelectTrigger>
                <SelectContent>
                  {staffList.filter(s => s.user_id).map(s => (
                    <SelectItem key={s.id} value={s.user_id}>{s.name} ({s.role})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={assignForm.shift_date}
                  onChange={(e) => setAssignForm({ ...assignForm, shift_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Shift Type</Label>
                <Select
                  value={assignForm.shift_type}
                  onValueChange={(v) => {
                    let start = "08:00", end = "16:00";
                    if (v === 'Afternoon') { start = "16:00"; end = "24:00"; }
                    if (v === 'Night') { start = "00:00"; end = "08:00"; }
                    setAssignForm({ ...assignForm, shift_type: v, start_time: start, end_time: end });
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning">Morning</SelectItem>
                    <SelectItem value="Afternoon">Afternoon</SelectItem>
                    <SelectItem value="Night">Night</SelectItem>
                    <SelectItem value="Rotating">Rotating</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={assignForm.start_time}
                  onChange={(e) => setAssignForm({ ...assignForm, start_time: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>End Time</Label>
                <Input
                  type="time"
                  value={assignForm.end_time}
                  onChange={(e) => setAssignForm({ ...assignForm, end_time: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAssignShift}>Assign Shift</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default ShiftManagement;
