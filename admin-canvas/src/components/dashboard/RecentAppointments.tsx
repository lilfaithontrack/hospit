import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock, Loader2 } from "lucide-react";
import api from "@/services/api";

interface Appointment {
  id: number;
  patient_name?: string;
  patient?: { first_name: string; last_name: string; name?: string };
  doctor_name?: string;
  doctor?: { first_name: string; last_name: string; name?: string };
  appointment_time?: string;
  time?: string;
  type?: string;
  status: string;
}

const statusStyles = {
  confirmed: "bg-success/10 text-success border-success/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  completed: "bg-primary/10 text-primary border-primary/20",
};

export function RecentAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get('/appointments/today');
        // Handle nested data structures gracefully
        const data = res.data?.data || res.data || [];
        setAppointments(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch (error) {
        console.error("Failed to fetch recent appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getPatientName = (apt: Appointment) => {
    if (apt.patient_name) return apt.patient_name;
    if (apt.patient) return apt.patient.name || `${apt.patient.first_name} ${apt.patient.last_name}`;
    return "Unknown Patient";
  };

  const getDoctorName = (apt: Appointment) => {
    if (apt.doctor_name) return apt.doctor_name;
    if (apt.doctor) return apt.doctor.name || `${apt.doctor.first_name} ${apt.doctor.last_name}`;
    return "Unknown Doctor";
  };

  const getTimeField = (apt: Appointment) => {
    if (apt.appointment_time) {
      try {
        const d = new Date(`1970-01-01T${apt.appointment_time}`);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } catch (e) {
        return apt.appointment_time;
      }
    }
    return apt.time || "N/A";
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Today's Appointments</CardTitle>
        <Badge variant="secondary" className="font-normal">
          {appointments.length} scheduled
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center p-4 text-muted-foreground text-sm">
            No appointments for today.
          </div>
        ) : (
          appointments.map((apt, index) => {
            const patientName = getPatientName(apt);
            const doctorName = getDoctorName(apt);
            const time = getTimeField(apt);
            const statusMatch = (apt.status || "pending").toLowerCase();
            const badgeStyle = statusStyles[statusMatch as keyof typeof statusStyles] || statusStyles.pending;

            return (
              <div
                key={apt.id || index}
                className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Avatar className="h-12 w-12 border-2 border-primary/20">
                  <AvatarFallback className="bg-primary/10 text-primary font-medium">
                    {patientName.split(" ").map(n => n?.[0] || "").join("").substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{patientName}</p>
                  <p className="text-sm text-muted-foreground truncate">{doctorName}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                    <Clock className="w-4 h-4" />
                    {time}
                  </div>
                  <Badge
                    variant="outline"
                    className={badgeStyle}
                  >
                    {apt.status || "Pending"}
                  </Badge>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
