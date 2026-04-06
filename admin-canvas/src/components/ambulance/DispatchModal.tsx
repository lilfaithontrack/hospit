import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

interface DispatchModalProps {
    onDispatch: () => void;
}

export function DispatchModal({ onDispatch }: DispatchModalProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        pickup_address: "",
        destination_address: "",
        pickup_location_lat: 40.7128, // Default NYC coordinates for demo
        pickup_location_lng: -74.0060,
        notes: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await axios.post("https://api.michutech.net/api/ambulance/requests", formData);
            toast.success("Ambulance dispatched successfully!");
            setOpen(false);
            onDispatch();
            setFormData({
                pickup_address: "",
                destination_address: "",
                pickup_location_lat: 40.7128,
                pickup_location_lng: -74.0060,
                notes: ""
            });
        } catch (error) {
            toast.error("Failed to dispatch ambulance");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    Dispatch Ambulance
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Dispatch New Ambulance</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="pickup">Pickup Address</Label>
                        <Input
                            id="pickup"
                            required
                            value={formData.pickup_address}
                            onChange={(e) => setFormData({ ...formData, pickup_address: e.target.value })}
                            placeholder="Enter pickup location"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Latitude</Label>
                            <Input
                                type="number"
                                step="any"
                                value={formData.pickup_location_lat}
                                onChange={(e) => setFormData({ ...formData, pickup_location_lat: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Longitude</Label>
                            <Input
                                type="number"
                                step="any"
                                value={formData.pickup_location_lng}
                                onChange={(e) => setFormData({ ...formData, pickup_location_lng: parseFloat(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="destination">Destination</Label>
                        <Input
                            id="destination"
                            required
                            value={formData.destination_address}
                            onChange={(e) => setFormData({ ...formData, destination_address: e.target.value })}
                            placeholder="Enter destination (e.g., Hospital)"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Patient condition, special requirements..."
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Dispatching..." : "Confirm Dispatch"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
