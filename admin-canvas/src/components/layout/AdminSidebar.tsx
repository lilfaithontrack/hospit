import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  Pill,
  FileText,
  TestTube,
  Bed,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
  AlertTriangle,
  Siren,
  HeartPulse,
  Building,
  Building2,
  Scan,
  Droplets,
  Truck,
  UserPlus,
  UserMinus,
  Package,
  Wrench,
  UtensilsCrossed,
  Clock,
  Shield,
  MessageSquare,
  BarChart3,
  UserCog,
  ShieldCheck,
  Monitor,
  Wifi,
  Lock,
  Banknote,
  Syringe,
  ClipboardList,
  ClipboardCheck,
  UserRoundCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/context/AuthContext";

// Nav items with module keys for permission checking
// Optional `roles` field: if set, group is ONLY visible to users with that role (not admins — they use general groups)
const navGroups: { title: string; roles?: string[]; items: { title: string; icon: any; path: string; module: string }[] }[] = [
  {
    title: "Overview",
    items: [
      { title: "Dashboard", icon: LayoutDashboard, path: "/", module: "dashboard" },
    ],
  },
  // ── Doctor Portal (only shown when role = doctor) ──────────────────────────
  {
    title: "Doctor Portal",
    roles: ["doctor"],
    items: [
      { title: "My Patients",           icon: Users,           path: "/patients",                  module: "patients" },
      { title: "My Appointments",       icon: Calendar,        path: "/appointments",              module: "appointments" },
      { title: "OPD Consultations",     icon: Building,        path: "/opd",                       module: "opd" },
      { title: "IPD Patients",          icon: Building2,       path: "/ipd",                       module: "ipd" },
      { title: "Medication Admin",      icon: Syringe,         path: "/medication-administration", module: "medication" },
      { title: "Patient Monitoring",    icon: Activity,        path: "/patient-monitoring",        module: "monitoring" },
      { title: "Nursing Diagnosis",     icon: ClipboardCheck,  path: "/nursing-diagnosis",         module: "nursing" },
      { title: "Shift Handover",        icon: UserRoundCheck,  path: "/shift-handover",            module: "nursing" },
      { title: "Emergency",             icon: AlertTriangle,   path: "/emergency",                 module: "emergency" },
      { title: "ICU",                   icon: HeartPulse,      path: "/icu",                       module: "icu" },
      { title: "Surgery",               icon: Siren,           path: "/surgery",                   module: "surgery" },
      { title: "Lab Tests",             icon: TestTube,        path: "/lab-tests",                 module: "lab-tests" },
      { title: "Radiology",             icon: Scan,            path: "/radiology",                 module: "radiology" },
      { title: "Discharge",             icon: UserMinus,       path: "/discharge",                 module: "discharge" },
      { title: "My Profile",            icon: Stethoscope,     path: "/doctors",                   module: "doctors" },
    ],
  },
  // ─────────────────────────────────────────────────────────────────────────
  {
    title: "Patient Care",
    items: [
      { title: "Patients", icon: Users, path: "/patients", module: "patients" },
      { title: "Appointments", icon: Calendar, path: "/appointments", module: "appointments" },
      { title: "OPD", icon: Building, path: "/opd", module: "opd" },
      { title: "IPD", icon: Building2, path: "/ipd", module: "ipd" },
      { title: "Medication Admin", icon: Syringe, path: "/medication-administration", module: "medication" },
      { title: "Patient Monitoring", icon: Activity, path: "/patient-monitoring", module: "monitoring" },
      { title: "Nursing Diagnosis", icon: ClipboardCheck, path: "/nursing-diagnosis", module: "nursing" },
      { title: "Shift Handover", icon: UserRoundCheck, path: "/shift-handover", module: "nursing" },
      { title: "Discharge", icon: UserMinus, path: "/discharge", module: "discharge" },
    ],
  },
  {
    title: "Critical Care",
    items: [
      { title: "Emergency", icon: AlertTriangle, path: "/emergency", module: "emergency" },
      { title: "ICU", icon: HeartPulse, path: "/icu", module: "icu" },
      { title: "Surgery", icon: Siren, path: "/surgery", module: "surgery" },
      { title: "Ambulance", icon: Truck, path: "/ambulance", module: "ambulance" },
    ],
  },
  {
    title: "Diagnostics",
    items: [
      { title: "Lab Tests", icon: TestTube, path: "/lab-tests", module: "lab-tests" },
      { title: "Radiology", icon: Scan, path: "/radiology", module: "radiology" },
      { title: "Blood Bank", icon: Droplets, path: "/blood-bank", module: "blood-bank" },
    ],
  },
  {
    title: "Staff & Resources",
    items: [
      { title: "Doctors", icon: Stethoscope, path: "/doctors", module: "doctors" },
      { title: "Staff", icon: UserCog, path: "/staff", module: "staff" },
      { title: "Staff Roles", icon: ShieldCheck, path: "/staff-roles", module: "staff" },
      { title: "Shift Management", icon: Clock, path: "/shift-management", module: "shift-management" },
      { title: "Rooms & Beds", icon: Bed, path: "/rooms", module: "rooms" },
    ],
  },
  {
    title: "Pharmacy & Supplies",
    items: [
      { title: "Pharmacy", icon: Pill, path: "/pharmacy", module: "pharmacy" },
      { title: "Inventory", icon: Package, path: "/inventory", module: "inventory" },
      { title: "Assets", icon: Wrench, path: "/assets", module: "assets" },
      { title: "Diet Plans", icon: UtensilsCrossed, path: "/diet", module: "diet" },
    ],
  },
  {
    title: "ICT & Security",
    items: [
      { title: "ICT Assets", icon: Monitor, path: "/ict-assets", module: "assets" },
      { title: "IT Tickets", icon: Wifi, path: "/ict-tickets", module: "assets" },
      { title: "Security Dashboard", icon: Lock, path: "/security", module: "security" },
    ],
  },
  {
    title: "Finance & Reports",
    items: [
      { title: "Billing", icon: FileText, path: "/billing", module: "billing" },
      { title: "Payroll", icon: Banknote, path: "/payroll", module: "payroll" },
      { title: "Insurance", icon: Shield, path: "/insurance", module: "insurance" },
      { title: "Reports", icon: BarChart3, path: "/reports", module: "reports" },
      { title: "Feedback", icon: MessageSquare, path: "/feedback", module: "feedback" },
    ],
  },
];

const bottomNavItems = [
  { title: "Settings", icon: Settings, path: "/settings", module: "settings" },
];

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { canAccessModule, hasRole, hasAnyRole, isAdmin, user } = useAuth();

  const isDoctor = hasRole('doctor') && !isAdmin();

  // Filter nav groups based on role + allowed modules
  const filteredNavGroups = navGroups
    .filter((group) => {
      if (group.roles && group.roles.length > 0) {
        // Role-gated group: only show for matching role (not admins — they use general groups)
        return !isAdmin() && hasAnyRole(group.roles);
      }
      // General group: hide from doctors (they use Doctor Portal) unless it's Overview
      if (isDoctor && group.title !== 'Overview') return false;
      return true;
    })
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessModule(item.module)),
    }))
    .filter((group) => group.items.length > 0);

  const filteredBottomNav = bottomNavItems.filter((item) =>
    canAccessModule(item.module)
  );

  return (
    <aside
      className={cn(
        "h-screen sidebar-gradient border-r border-sidebar-border flex flex-col transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
            <Activity className="w-6 h-6 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-lg font-bold text-sidebar-foreground">HMS</h1>
              <p className="text-xs text-sidebar-foreground/60">Dreamers HMS</p>
            </div>
          )}
        </div>
      </div>

      {/* User info */}
      {!collapsed && user && (
        <div className="px-6 py-3 border-b border-sidebar-border">
          <p className="text-sm font-medium text-sidebar-foreground truncate">
            {user.staffName || user.email}
          </p>
          <p className="text-xs text-sidebar-foreground/50">
            {user.role?.name || 'Staff'}
          </p>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1">
        <nav className="p-4 space-y-4">
          {filteredNavGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <h3 className="px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50">
                  {group.title}
                </h3>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "animate-pulse-gentle")} />
                      {!collapsed && (
                        <span className="font-medium text-sm animate-fade-in">{item.title}</span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* Bottom nav */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        {filteredBottomNav.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium">{item.title}</span>}
            </NavLink>
          );
        })}

        {/* Collapse button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full justify-center text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent mt-2"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5 mr-2" />
              <span>Collapse</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
