import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Utensils, Apple, Leaf, AlertTriangle, Plus, Loader2 } from "lucide-react";
import { dietService, DietStats } from "@/services/dietService";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea"; // Assuming Textarea component exists
import { patientService } from "@/services/patientService";

const dietColors: Record<string, string> = {
  'Regular': 'bg-success/10 text-success',
  'Diabetic': 'bg-warning/10 text-warning',
  'Low Sodium': 'bg-info/10 text-info',
  'Liquid': 'bg-purple-500/10 text-purple-500',
  'NPO': 'bg-destructive/10 text-destructive',
};

const Diet = () => {
  const [stats, setStats] = useState<DietStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    patient_id: "",
    type: "Regular",
    start_date: new Date().toISOString().split('T')[0],
    instructions: ""
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchPatients();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await dietService.getStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch diet stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await patientService.getAll({ limit: 100 });
      setPatients(response.data || []);
    } catch (error) {
      console.error("Failed to fetch patients:", error);
    }
  };

  const handleCreateDiet = async () => {
    if (!formData.patient_id) {
      toast({ title: "Error", description: "Please select a patient", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      await dietService.create(formData);
      toast({ title: "Success", description: "Diet plan created successfully" });
      setIsDialogOpen(false);
      fetchStats();
      setFormData({ ...formData, patient_id: "", instructions: "" });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create diet plan",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getTotalPatients = () => {
    if (!stats?.byType) return 0;
    return stats.byType.reduce((sum, item) => sum + item.count, 0);
  };

  const getCountByType = (type: string) => {
    return stats?.byType.find(t => t.type === type)?.count || 0;
  };

  const getSpecialDietCount = () => {
    if (!stats?.byType) return 0;
    return stats.byType.filter(t => t.type !== 'Regular').reduce((sum, item) => sum + item.count, 0);
  };

  return (
    <AdminLayout title="Diet & Nutrition" subtitle="Manage patient dietary requirements">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Active Plans</p>
                <p className="text-3xl font-bold">
                  {loading ? "..." : getTotalPatients()}
                </p>
              </div>
              <Utensils className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Diet Types</p>
                <p className="text-3xl font-bold">{stats?.byType?.length || 0}</p>
              </div>
              <Apple className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Special Diets</p>
                <p className="text-3xl font-bold">
                  {loading ? "..." : getSpecialDietCount()}
                </p>
              </div>
              <Leaf className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">NPO</p>
                <p className="text-3xl font-bold text-destructive">
                  {loading ? "..." : getCountByType('NPO')}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end mb-6">
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Assign Diet Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Diet Plans */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Diet Plans Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
            ) : stats?.byType?.map((diet) => (
              <div key={diet.type} className="flex justify-between items-center py-2 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <Badge className={dietColors[diet.type] || 'bg-secondary text-secondary-foreground'}>{diet.type}</Badge>
                </div>
                <span className="font-bold">{diet.count} patients</span>
              </div>
            )) || <p className="text-center text-muted-foreground py-4">No data available</p>}
          </CardContent>
        </Card>

        {/* Meal Schedule - Kept static for now as requested schedule is usually fixed */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Meal Schedule (Standard)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { meal: 'Breakfast', time: '07:00 - 08:00' },
              { meal: 'Lunch', time: '12:00 - 13:00' },
              { meal: 'Dinner', time: '18:00 - 19:00' },
            ].map((meal) => (
              <div key={meal.meal} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium">{meal.meal}</p>
                  <p className="text-sm text-muted-foreground">{meal.time}</p>
                </div>
                <Badge variant="outline">Scheduled</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Diet Plan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Patient</Label>
              <Select onValueChange={(v) => setFormData({ ...formData, patient_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select Patient" /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {patients.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Diet Type</Label>
              <Select defaultValue="Regular" onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.keys(dietColors).map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Instructions</Label>
              <Textarea
                placeholder="Specific dietary instructions..."
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateDiet} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Diet;
