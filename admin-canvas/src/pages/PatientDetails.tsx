import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft, User, Phone, Mail, MapPin, Calendar, Heart,
  AlertTriangle, FileText, Activity, Clock, Loader2, Shield
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { patientService, Patient, PatientInsurance } from "@/services/patientService";

const DetailItem = ({ label, value, icon: Icon }: { label: string, value?: string | number | null, icon?: any }) => (
  <div className="space-y-1">
    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4" />}
      {label}
    </p>
    {value ? (
      <p className="text-sm font-medium">{value}</p>
    ) : (
      <p className="text-sm font-bold text-red-500">null</p>
    )}
  </div>
);

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [insurance, setInsurance] = useState<PatientInsurance | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [patientRes, insuranceRes] = await Promise.allSettled([
        patientService.getById(id!),
        patientService.getInsurance(id!)
      ]);

      if (patientRes.status === 'fulfilled') {
        setPatient(patientRes.value || null);
      } else {
        throw new Error("Failed to load patient");
      }

      if (insuranceRes.status === 'fulfilled') {
        // Insurance might be an array or single object depending on backend, assuming single or taking first
        const insData = Array.isArray(insuranceRes.value) ? insuranceRes.value[0] : insuranceRes.value;
        setInsurance(insData || null);
      }

    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load patient details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Loading...">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AdminLayout>
    );
  }

  if (!patient) {
    return (
      <AdminLayout title="Patient Not Found">
        <div className="flex flex-col items-center justify-center h-64">
          <p className="text-muted-foreground mb-4">Patient not found</p>
          <Button onClick={() => navigate("/patients")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Patients
          </Button>
        </div>
      </AdminLayout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-success/10 text-success";
      case "Critical": return "bg-destructive/10 text-destructive";
      case "Discharged": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <AdminLayout title="Patient Details" subtitle={patient.name}>
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate("/patients")} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Patients
        </Button>

        {/* Basic Info Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="w-12 h-12 text-primary" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-2xl font-bold">{patient.name}</h2>
                  <p className="text-muted-foreground">{patient.patient_id}</p>
                  <Badge className={`mt-2 ${getStatusColor(patient.status)}`}>
                    {patient.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4 border-t">
                  <DetailItem label="Age" value={patient.age ? `${patient.age} years` : null} icon={Calendar} />
                  <DetailItem label="Gender" value={patient.gender} icon={User} />
                  <DetailItem label="Blood Group" value={patient.blood_group} icon={Heart} />
                  <DetailItem label="Phone" value={patient.phone} icon={Phone} />
                  <DetailItem label="Email" value={patient.email} icon={Mail} />
                  <DetailItem label="Last Visit" value={patient.lastVisit} icon={Clock} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Address & Personal</TabsTrigger>
            <TabsTrigger value="insurance">Insurance</TabsTrigger>
            <TabsTrigger value="medical">Medical & Emergency</TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" /> Address Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <DetailItem label="Region" value={patient.region} />
                  <DetailItem label="Subcity / Zone" value={patient.subcity} />
                  <DetailItem label="Woreda" value={patient.woreda} />
                  <DetailItem label="House Number" value={patient.house_number} />
                  <DetailItem label="Full Address" value={patient.address} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insurance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5" /> Insurance Information</CardTitle>
                <CardDescription>Policy and Coverage Details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Patient Insurance Info if no detailed record */}
                {!insurance && (
                  <div className="p-4 border rounded bg-muted/20">
                    <p>No detailed insurance record found.</p>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <DetailItem label="Provider (Basic)" value={patient.insurance_provider} />
                      <DetailItem label="Policy # (Basic)" value={patient.insurance_policy_number} />
                    </div>
                  </div>
                )}

                {insurance && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <DetailItem label="Provider" value={insurance.provider_id} /> {/* Ideally fetch name */}
                      <DetailItem label="Policy Number" value={insurance.policy_number} />
                      <DetailItem label="Member ID" value={insurance.member_id} />
                      <DetailItem label="Group Number" value={insurance.group_number} />
                      <DetailItem label="Plan Type" value={insurance.plan_type} />
                      <DetailItem label="Coverage Type" value={insurance.coverage_type} />
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-3">Dates & Status</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <DetailItem label="Policy Start" value={insurance.policy_start_date} />
                        <DetailItem label="Policy Expiry" value={insurance.policy_expiry_date} />
                        <DetailItem label="Verification Status" value={insurance.verification_status} />
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-3">Financials</h4>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <DetailItem label="Coverage %" value={insurance.coverage_percentage ? `${insurance.coverage_percentage}%` : null} />
                        <DetailItem label="Deductible" value={insurance.deductible_amount} />
                        <DetailItem label="Co-pay" value={insurance.copay} />
                        <DetailItem label="Max Limit" value={insurance.max_coverage_limit} />
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-3">Employer Info</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <DetailItem label="Company" value={insurance.employer_company_name} />
                        <DetailItem label="Employee ID" value={insurance.employee_id} />
                        <DetailItem label="Contact" value={insurance.employer_contact} />
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medical">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Activity className="w-5 h-5" /> Medical Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DetailItem label="Allergies" value={patient.allergies} />
                    <DetailItem label="Medical History" value={patient.medical_history} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Phone className="w-5 h-5" /> Emergency Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DetailItem label="Name" value={patient.emergency_contact_name} />
                    <DetailItem label="Phone" value={patient.emergency_contact_phone} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default PatientDetails;
