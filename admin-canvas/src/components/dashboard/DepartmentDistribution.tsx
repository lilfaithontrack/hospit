import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Loader2 } from "lucide-react";
import api from "@/services/api";

export function DepartmentDistribution() {
  const [departmentData, setDepartmentData] = useState<any[]>([
    { name: "Cardiology", value: 35, color: "hsl(var(--chart-1))" },
    { name: "Neurology", value: 25, color: "hsl(var(--chart-2))" },
    { name: "Orthopedics", value: 20, color: "hsl(var(--chart-3))" },
    { name: "Pediatrics", value: 15, color: "hsl(var(--chart-4))" },
    { name: "Others", value: 5, color: "hsl(var(--chart-5))" },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await api.get('/staff?limit=500');
        const staffList = res.data?.data || Array.isArray(res.data) ? res.data : [];

        if (staffList.length > 0) {
          const deptCount = staffList.reduce((acc: any, staff: any) => {
            let dept = staff.department_name || staff.department || staff.specialization || 'General';
            // some mapping might return an object, we need a string
            if (typeof dept === 'object' && dept !== null) {
              dept = dept.name || 'General';
            }
            acc[dept] = (acc[dept] || 0) + 1;
            return acc;
          }, {});

          const colors = [
            "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
            "hsl(var(--chart-4))", "hsl(var(--chart-5))", "#8884d8", "#82ca9d", "#ffc658"
          ];

          const data = Object.entries(deptCount).map(([name, value], i) => ({
            name,
            value,
            color: colors[i % colors.length]
          }));

          setDepartmentData(data);
        }
      } catch (error) {
        console.error("Failed to fetch staff departments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, []);

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Department Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-72 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : departmentData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-muted-foreground">
            No department data available.
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span style={{ color: "hsl(var(--foreground))", fontSize: "12px" }}>
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
