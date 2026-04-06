import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Loader2 } from "lucide-react";
import api from "@/services/api";

const defaultData = [
  { name: "Mon", patients: 45, revenue: 12400 },
  { name: "Tue", patients: 52, revenue: 14200 },
  { name: "Wed", patients: 38, revenue: 9800 },
  { name: "Thu", patients: 65, revenue: 18500 },
  { name: "Fri", patients: 48, revenue: 13200 },
  { name: "Sat", patients: 32, revenue: 8600 },
  { name: "Sun", patients: 28, revenue: 7200 },
];

export function PatientOverviewChart() {
  const [patientData, setPatientData] = useState<any[]>(defaultData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aptRes, billRes] = await Promise.all([
          api.get('/appointments?limit=500').catch(() => ({ data: { data: [] } })),
          api.get('/billing?limit=500').catch(() => ({ data: { data: [] } }))
        ]);

        let appointments = aptRes.data?.data || [];
        if (!Array.isArray(appointments) && Array.isArray(aptRes.data)) appointments = aptRes.data;

        let bills = billRes.data?.data || [];
        if (!Array.isArray(bills) && Array.isArray(billRes.data)) bills = billRes.data;

        if (appointments.length > 0 || bills.length > 0) {
          const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          const aggregated = days.map(day => ({ name: day, patients: 0, revenue: 0 }));

          // Group appointments by day
          appointments.forEach((apt: any) => {
            const dateStr = apt.appointment_date || apt.createdAt || apt.date;
            if (dateStr) {
              const d = new Date(dateStr);
              if (!isNaN(d.getTime())) {
                aggregated[d.getDay()].patients += 1;
              }
            }
          });

          // Group billing by day
          bills.forEach((bill: any) => {
            const dateStr = bill.bill_date || bill.createdAt || bill.date || bill.issue_date;
            if (dateStr) {
              const d = new Date(dateStr);
              if (!isNaN(d.getTime())) {
                let amount = typeof bill.total_amount === 'number' ? bill.total_amount : parseFloat(bill.total_amount);
                if (isNaN(amount)) amount = parseFloat(bill.amount) || parseFloat(bill.net_amount) || 0;
                aggregated[d.getDay()].revenue += amount;
              }
            }
          });

          // Reorder array so today is last
          const today = new Date().getDay();
          const orderedData = [];
          for (let i = 1; i <= 7; i++) {
            orderedData.push(aggregated[(today + i) % 7]);
          }

          // If there's some data, use it; otherwise fallback to default
          const hasData = orderedData.some(d => d.patients > 0 || d.revenue > 0);
          if (hasData) {
            setPatientData(orderedData);
          }
        }
      } catch (error) {
        console.error("Failed to fetch chart data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Patient Overview</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-72 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientData}>
                <defs>
                  <linearGradient id="patientGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Area
                  type="monotone"
                  dataKey="patients"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#patientGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
