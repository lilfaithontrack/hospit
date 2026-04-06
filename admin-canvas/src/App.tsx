import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Lazy load all pages for better performance
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Patients = lazy(() => import("./pages/Patients"));
const PatientDetails = lazy(() => import("./pages/PatientDetails"));
const Doctors = lazy(() => import("./pages/Doctors"));
const DoctorDetails = lazy(() => import("./pages/DoctorDetails"));
const Appointments = lazy(() => import("./pages/Appointments"));
const Pharmacy = lazy(() => import("./pages/Pharmacy"));
const LabTests = lazy(() => import("./pages/LabTests"));
const Billing = lazy(() => import("./pages/Billing"));
const Rooms = lazy(() => import("./pages/Rooms"));
const Settings = lazy(() => import("./pages/Settings"));
const Staff = lazy(() => import("./pages/Staff"));
const StaffRoles = lazy(() => import("./pages/StaffRoles"));
const Emergency = lazy(() => import("./pages/Emergency"));
const Surgery = lazy(() => import("./pages/Surgery"));
const ICU = lazy(() => import("./pages/ICU"));
const OPD = lazy(() => import("./pages/OPD"));
const IPD = lazy(() => import("./pages/IPD"));
const Radiology = lazy(() => import("./pages/Radiology"));
const BloodBank = lazy(() => import("./pages/BloodBank"));
const Ambulance = lazy(() => import("./pages/Ambulance"));
const MedicationAdministration = lazy(() => import("./pages/MedicationAdministration"));
const PatientMonitoring = lazy(() => import("./pages/PatientMonitoring"));
const NursingDiagnosis = lazy(() => import("./pages/NursingDiagnosis"));
const ShiftHandover = lazy(() => import("./pages/ShiftHandover"));

const Discharge = lazy(() => import("./pages/Discharge"));
const Inventory = lazy(() => import("./pages/Inventory"));
const Assets = lazy(() => import("./pages/Assets"));
const Diet = lazy(() => import("./pages/Diet"));
const ShiftManagement = lazy(() => import("./pages/ShiftManagement"));
const Insurance = lazy(() => import("./pages/Insurance"));
const Feedback = lazy(() => import("./pages/Feedback"));
const Reports = lazy(() => import("./pages/Reports"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const ICTAssets = lazy(() => import("./pages/ICTAssets"));
const ICTTickets = lazy(() => import("./pages/ICTTickets"));
const SecurityDashboard = lazy(() => import("./pages/SecurityDashboard"));
const Payroll = lazy(() => import("./pages/Payroll"));
const Activation = lazy(() => import("./pages/Activation"));

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/activate" element={<Activation />} />
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* Protected routes with module-based access */}
              <Route path="/" element={<ProtectedRoute requiredModule="dashboard"><Dashboard /></ProtectedRoute>} />

              {/* Patient Care */}
              <Route path="/patients" element={<ProtectedRoute requiredModule="patients"><Patients /></ProtectedRoute>} />
              <Route path="/patients/:id" element={<ProtectedRoute requiredModule="patients"><PatientDetails /></ProtectedRoute>} />
              <Route path="/appointments" element={<ProtectedRoute requiredModule="appointments"><Appointments /></ProtectedRoute>} />
              <Route path="/opd" element={<ProtectedRoute requiredModule="opd"><OPD /></ProtectedRoute>} />
              <Route path="/ipd" element={<ProtectedRoute requiredModule="ipd"><IPD /></ProtectedRoute>} />
              <Route path="/medication-administration" element={<ProtectedRoute requiredModule="medication"><MedicationAdministration /></ProtectedRoute>} />
              <Route path="/patient-monitoring" element={<ProtectedRoute requiredModule="monitoring"><PatientMonitoring /></ProtectedRoute>} />
              <Route path="/nursing-diagnosis" element={<ProtectedRoute requiredModule="nursing"><NursingDiagnosis /></ProtectedRoute>} />
              <Route path="/shift-handover" element={<ProtectedRoute requiredModule="nursing"><ShiftHandover /></ProtectedRoute>} />
              <Route path="/discharge" element={<ProtectedRoute requiredModule="discharge"><Discharge /></ProtectedRoute>} />

              {/* Critical Care */}
              <Route path="/emergency" element={<ProtectedRoute requiredModule="emergency"><Emergency /></ProtectedRoute>} />
              <Route path="/icu" element={<ProtectedRoute requiredModule="icu"><ICU /></ProtectedRoute>} />
              <Route path="/surgery" element={<ProtectedRoute requiredModule="surgery"><Surgery /></ProtectedRoute>} />
              <Route path="/ambulance" element={<ProtectedRoute requiredModule="ambulance"><Ambulance /></ProtectedRoute>} />

              {/* Diagnostics */}
              <Route path="/lab-tests" element={<ProtectedRoute requiredModule="lab-tests"><LabTests /></ProtectedRoute>} />
              <Route path="/radiology" element={<ProtectedRoute requiredModule="radiology"><Radiology /></ProtectedRoute>} />
              <Route path="/blood-bank" element={<ProtectedRoute requiredModule="blood-bank"><BloodBank /></ProtectedRoute>} />

              {/* Staff & Resources */}
              <Route path="/doctors" element={<ProtectedRoute requiredModule="doctors"><Doctors /></ProtectedRoute>} />
              <Route path="/doctors/:id" element={<ProtectedRoute requiredModule="doctors"><DoctorDetails /></ProtectedRoute>} />
              <Route path="/staff" element={<ProtectedRoute requiredModule="staff"><Staff /></ProtectedRoute>} />
              <Route path="/staff-roles" element={<ProtectedRoute requiredModule="staff"><StaffRoles /></ProtectedRoute>} />
              <Route path="/shift-management" element={<ProtectedRoute requiredModule="shift-management"><ShiftManagement /></ProtectedRoute>} />
              <Route path="/rooms" element={<ProtectedRoute requiredModule="rooms"><Rooms /></ProtectedRoute>} />

              {/* Pharmacy & Supplies */}
              <Route path="/pharmacy" element={<ProtectedRoute requiredModule="pharmacy"><Pharmacy /></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute requiredModule="inventory"><Inventory /></ProtectedRoute>} />
              <Route path="/assets" element={<ProtectedRoute requiredModule="assets"><Assets /></ProtectedRoute>} />
              <Route path="/diet" element={<ProtectedRoute requiredModule="diet"><Diet /></ProtectedRoute>} />

              {/* Finance & Reports */}
              <Route path="/billing" element={<ProtectedRoute requiredModule="billing"><Billing /></ProtectedRoute>} />
              <Route path="/insurance" element={<ProtectedRoute requiredModule="insurance"><Insurance /></ProtectedRoute>} />
              <Route path="/payroll" element={<ProtectedRoute requiredModule="payroll"><Payroll /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute requiredModule="reports"><Reports /></ProtectedRoute>} />
              <Route path="/feedback" element={<ProtectedRoute requiredModule="feedback"><Feedback /></ProtectedRoute>} />

              {/* ICT & Security */}
              <Route path="/ict-assets" element={<ProtectedRoute requiredModule="assets"><ICTAssets /></ProtectedRoute>} />
              <Route path="/ict-tickets" element={<ProtectedRoute requiredModule="assets"><ICTTickets /></ProtectedRoute>} />
              <Route path="/security" element={<ProtectedRoute requiredModule="security"><SecurityDashboard /></ProtectedRoute>} />

              {/* Settings */}
              <Route path="/settings" element={<ProtectedRoute requiredModule="settings"><Settings /></ProtectedRoute>} />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
