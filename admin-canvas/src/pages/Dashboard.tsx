import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentAppointments } from "@/components/dashboard/RecentAppointments";
import { PatientOverviewChart } from "@/components/dashboard/PatientOverviewChart";
import { DepartmentDistribution } from "@/components/dashboard/DepartmentDistribution";
import { BedOccupancy } from "@/components/dashboard/BedOccupancy";
import {
  Users,
  Stethoscope,
  Calendar,
  DollarSign,
} from "lucide-react";
import api from "@/services/api";

interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  revenue: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    totalDoctors: 0,
    todayAppointments: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch multiple stats in parallel
        const [patientsRes, doctorsRes, appointmentsRes, billingRes] = await Promise.all([
          api.get('/patients?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
          api.get('/doctors?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
          api.get('/appointments/today').catch(() => ({ data: { data: [] } })),
          api.get('/billing?limit=500').catch(() => ({ data: { data: [] } }))
        ]);

        let revenue = 0;
        let bills = billingRes.data?.data || [];
        if (!Array.isArray(bills) && Array.isArray(billingRes.data)) bills = billingRes.data;

        if (bills.length > 0) {
          const now = new Date();
          bills.forEach((bill: any) => {
            const dateStr = bill.bill_date || bill.createdAt || bill.date || bill.issue_date;
            if (dateStr) {
              const d = new Date(dateStr);
              if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
                let amount = typeof bill.total_amount === 'number' ? bill.total_amount : parseFloat(bill.total_amount);
                if (isNaN(amount)) amount = parseFloat(bill.amount) || parseFloat(bill.net_amount) || 0;
                revenue += amount;
              }
            }
          });
        }

        let todayApps = 0;
        const aptsData = appointmentsRes.data?.data || appointmentsRes.data;
        if (Array.isArray(aptsData)) todayApps = aptsData.length;

        setStats({
          totalPatients: patientsRes.data?.pagination?.total || patientsRes.data?.total || 0,
          totalDoctors: doctorsRes.data?.pagination?.total || doctorsRes.data?.total || 0,
          todayAppointments: todayApps,
          revenue: revenue,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Welcome back! Here's what's happening today."
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Patients"
          value={loading ? "..." : stats.totalPatients.toLocaleString()}
          change="Active patients in system"
          changeType="neutral"
          icon={Users}
          iconColor="bg-primary/10 text-primary"
        />
        <StatCard
          title="Active Doctors"
          value={loading ? "..." : stats.totalDoctors.toString()}
          change="Available for appointments"
          changeType="positive"
          icon={Stethoscope}
          iconColor="bg-info/10 text-info"
        />
        <StatCard
          title="Today's Appointments"
          value={loading ? "..." : stats.todayAppointments.toString()}
          change="Scheduled for today"
          changeType="neutral"
          icon={Calendar}
          iconColor="bg-warning/10 text-warning"
        />
        <StatCard
          title="Revenue (MTD)"
          value={loading ? "..." : `ETB ${stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change="This month's earnings"
          changeType="positive"
          icon={DollarSign}
          iconColor="bg-success/10 text-success"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <PatientOverviewChart />
        </div>
        <DepartmentDistribution />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentAppointments />
        <BedOccupancy />
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
