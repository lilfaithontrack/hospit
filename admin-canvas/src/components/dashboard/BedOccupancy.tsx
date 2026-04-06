import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bed, AlertCircle, Loader2 } from "lucide-react";
import api from "@/services/api";

export function BedOccupancy() {
  const [bedData, setBedData] = useState<any[]>([
    { type: "ICU", total: 20, occupied: 18, available: 2 },
    { type: "General Ward", total: 100, occupied: 72, available: 28 },
    { type: "Private Room", total: 30, occupied: 25, available: 5 },
    { type: "Emergency", total: 15, occupied: 12, available: 3 },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('/rooms?limit=500');
        const rooms = res.data?.data || Array.isArray(res.data) ? res.data : [];

        if (rooms.length > 0) {
          const grouped = rooms.reduce((acc: any, room: any) => {
            const type = room.room_type || 'General Ward';
            if (!acc[type]) acc[type] = { type, total: 0, occupied: 0, available: 0 };

            const total = parseInt(room.total_beds) || 1;
            const available = parseInt(room.available_beds) !== undefined && !isNaN(parseInt(room.available_beds))
              ? parseInt(room.available_beds)
              : total;
            const occupied = total - available;

            acc[type].total += total;
            acc[type].available += available;
            acc[type].occupied += occupied;
            return acc;
          }, {});

          setBedData(Object.values(grouped));
        }
      } catch (error) {
        console.error("Failed to fetch beds:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Bed Occupancy</CardTitle>
        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
          Live Status
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : bedData.length === 0 ? (
          <div className="text-center p-4 text-muted-foreground text-sm">
            No bed data available.
          </div>
        ) : (
          bedData.map((bed, index) => {
            const occupancyRate = bed.total > 0 ? (bed.occupied / bed.total) * 100 : 0;
            const isHighOccupancy = occupancyRate > 85;

            return (
              <div key={bed.type} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bed className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{bed.type}</span>
                    {isHighOccupancy && (
                      <AlertCircle className="w-4 h-4 text-warning" />
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">
                      {bed.occupied}/{bed.total}
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        bed.available <= 3 && bed.total > 0
                          ? "bg-destructive/10 text-destructive border-destructive/20"
                          : "bg-success/10 text-success border-success/20"
                      }
                    >
                      {bed.available} available
                    </Badge>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isHighOccupancy ? "bg-warning" : "bg-primary"
                      }`}
                    style={{ width: `${occupancyRate}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
