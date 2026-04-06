import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Users, UserCheck, Calendar, Activity, Loader2, FileText, Star, Boxes, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { reportService } from "@/services/reportService";

const Reports = () => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [inventoryStats, setInventoryStats] = useState<any>(null);
  const [assetStats, setAssetStats] = useState<any>(null);
  const [feedbackStats, setFeedbackStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => { fetchAllStats(); }, []);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      const [dash, inv, ast, fb] = await Promise.all([
        reportService.getDashboardStats(),
        reportService.getInventoryStats().catch(() => null),
        reportService.getAssetStats().catch(() => null),
        reportService.getFeedbackStats().catch(() => null),
      ]);
      setDashboard(dash);
      setInventoryStats(inv);
      setAssetStats(ast);
      setFeedbackStats(fb);
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to load reports data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const formatETB = (amount: number) => `ETB ${(amount || 0).toLocaleString()}`;

  if (loading) {
    return (
      <AdminLayout title="Reports" subtitle="Hospital Analytics & Reports">
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-12 h-12 animate-spin text-muted-foreground" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Reports" subtitle="Hospital Analytics & Reports Dashboard">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-3xl font-bold text-blue-700">{dashboard?.patients || 0}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-white border-green-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Doctors</p>
                <p className="text-3xl font-bold text-green-700">{dashboard?.doctors || 0}</p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Appointments</p>
                <p className="text-3xl font-bold text-purple-700">{dashboard?.appointments || 0}</p>
              </div>
              <Calendar className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bills</p>
                <p className="text-3xl font-bold text-orange-700">{dashboard?.bills || 0}</p>
              </div>
              <FileText className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Inventory Report */}
        {inventoryStats && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Boxes className="w-5 h-5" /> Inventory Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-muted rounded-md">
                  <p className="text-2xl font-bold">{inventoryStats.totals?.total_items || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Items</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-md">
                  <p className="text-2xl font-bold">{formatETB(inventoryStats.totals?.total_value || 0)}</p>
                  <p className="text-xs text-muted-foreground">Total Value</p>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-md border border-yellow-200">
                  <p className="text-2xl font-bold text-yellow-600">{inventoryStats.totals?.low_stock_count || 0}</p>
                  <p className="text-xs text-muted-foreground">Low Stock</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-md border border-red-200">
                  <p className="text-2xl font-bold text-red-600">{inventoryStats.totals?.out_of_stock_count || 0}</p>
                  <p className="text-xs text-muted-foreground">Out of Stock</p>
                </div>
              </div>
              {inventoryStats.byCategory && inventoryStats.byCategory.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Items</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventoryStats.byCategory.map((cat: any) => (
                      <TableRow key={cat.category}>
                        <TableCell>{cat.category}</TableCell>
                        <TableCell className="text-right">{cat.count}</TableCell>
                        <TableCell className="text-right">{formatETB(cat.value)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}

        {/* Asset Report */}
        {assetStats && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Package className="w-5 h-5" /> Asset Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-muted rounded-md">
                  <p className="text-2xl font-bold">{assetStats.totals?.total_assets || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Assets</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-md">
                  <p className="text-2xl font-bold">{formatETB(assetStats.totals?.total_current_value || 0)}</p>
                  <p className="text-xs text-muted-foreground">Current Value</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-md border border-green-200">
                  <p className="text-2xl font-bold text-green-600">{assetStats.totals?.active_count || 0}</p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-md border border-yellow-200">
                  <p className="text-2xl font-bold text-yellow-600">{assetStats.totals?.maintenance_count || 0}</p>
                  <p className="text-xs text-muted-foreground">Under Maintenance</p>
                </div>
              </div>
              {assetStats.byCategory && assetStats.byCategory.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Count</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assetStats.byCategory.map((cat: any) => (
                      <TableRow key={cat.category}>
                        <TableCell>{cat.category}</TableCell>
                        <TableCell className="text-right">{cat.count}</TableCell>
                        <TableCell className="text-right">{formatETB(cat.value)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Feedback Report */}
      {feedbackStats && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><Star className="w-5 h-5 text-yellow-500" /> Patient Satisfaction Report</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-muted rounded-md">
                <p className="text-2xl font-bold">{feedbackStats.overall?.total || 0}</p>
                <p className="text-xs text-muted-foreground">Total Feedback</p>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-md border border-yellow-200">
                <p className="text-2xl font-bold text-yellow-600">★ {feedbackStats.overall?.avg_rating || '0.0'}</p>
                <p className="text-xs text-muted-foreground">Average Rating</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-md border border-green-200">
                <p className="text-2xl font-bold text-green-600">{feedbackStats.overall?.positive_percent || 0}%</p>
                <p className="text-xs text-muted-foreground">Positive</p>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-md border border-red-200">
                <p className="text-2xl font-bold text-red-600">{feedbackStats.overall?.negative_percent || 0}%</p>
                <p className="text-xs text-muted-foreground">Negative</p>
              </div>
            </div>
            {feedbackStats.byType && feedbackStats.byType.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feedback Type</TableHead>
                    <TableHead className="text-right">Count</TableHead>
                    <TableHead className="text-right">Avg Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedbackStats.byType.map((type: any) => (
                    <TableRow key={type.feedback_type}>
                      <TableCell>{type.feedback_type}</TableCell>
                      <TableCell className="text-right">{type.count}</TableCell>
                      <TableCell className="text-right">
                        <span className={Number(type.avg_rating) >= 4 ? 'text-green-600' : Number(type.avg_rating) >= 3 ? 'text-yellow-600' : 'text-red-600'}>
                          ★ {Number(type.avg_rating).toFixed(1)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {feedbackStats.recent && feedbackStats.recent.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2 text-sm">Recent Feedback</h4>
                <div className="space-y-2">
                  {feedbackStats.recent.map((fb: any) => (
                    <div key={fb.id} className="flex justify-between items-start p-2 bg-muted rounded-md">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{fb.patient_name || 'Anonymous'}</span>
                          <Badge variant="secondary" className="text-xs">{fb.feedback_type}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate max-w-md">{fb.comment}</p>
                      </div>
                      <span className="text-yellow-500 text-sm">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </AdminLayout>
  );
};

export default Reports;
