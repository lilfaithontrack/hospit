import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { ictService, ICTAsset } from '../services/ictService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Monitor, Plus, Settings, Trash2 } from 'lucide-react';
import { AssetFormDialog } from '../components/forms/AssetFormDialog';
import { useToast } from "@/components/ui/use-toast";

const ICTAssets = () => {
    const [assets, setAssets] = useState<ICTAsset[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<ICTAsset | null>(null);
    const { toast } = useToast();

    const fetchAssets = async () => {
        try {
            const response = await ictService.getAssets();
            setAssets(response.data || []);
        } catch (error) {
            console.error("Failed to fetch assets", error);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const handleSubmit = async (data: any) => {
        try {
            if (selectedAsset) {
                await ictService.updateAsset(selectedAsset.id, data);
                toast({ title: "Success", description: "Asset updated successfully." });
            } else {
                await ictService.addAsset(data);
                toast({ title: "Success", description: "Asset added successfully." });
            }
            setModalOpen(false);
            fetchAssets();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to save asset." });
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this asset?")) return;
        try {
            await ictService.deleteAsset(id);
            toast({ title: "Success", description: "Asset deleted successfully." });
            fetchAssets();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to delete asset." });
        }
    };

    return (
        <AdminLayout title="ICT Assets" subtitle="Hardware and Software Inventory">
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    {/* Summary Stats can go here */}
                    <div className="flex gap-2 ml-auto">
                        <Button onClick={() => { setSelectedAsset(null); setModalOpen(true); }} className="gap-2">
                            <Plus className="w-4 h-4" /> Add Asset
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assets.map((asset) => (
                        <Card key={asset.id} className="hover:shadow-md transition-shadow group relative">
                            <CardHeader className="flex flex-row items-start justify-between pb-2">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Monitor className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base font-semibold">{asset.type}</CardTitle>
                                        <p className="text-xs text-muted-foreground">{asset.serial_number}</p>
                                    </div>
                                </div>
                                <Badge variant={asset.status === 'Active' ? 'default' : 'secondary'}>
                                    {asset.status}
                                </Badge>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Brand</p>
                                        <p className="font-medium">{asset.brand}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Model</p>
                                        <p className="font-medium">{asset.model}</p>
                                    </div>
                                    <div className="col-span-2 mt-2 pt-2 border-t">
                                        <p className="text-xs text-muted-foreground">Assigned To</p>
                                        <p className="font-medium">{asset.assigned_to || 'Unassigned'}</p>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button variant="outline" size="sm" onClick={() => { setSelectedAsset(asset); setModalOpen(true); }}>
                                        <Settings className="w-3 h-3 mr-1" /> Edit
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(asset.id)}>
                                        <Trash2 className="w-3 h-3" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {assets.length === 0 && (
                        <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                            No assets found. Click "Add Asset" to create one.
                        </div>
                    )}
                </div>
            </div>

            <AssetFormDialog
                open={modalOpen}
                onOpenChange={setModalOpen}
                initialData={selectedAsset}
                onSubmit={handleSubmit}
            />
        </AdminLayout>
    );
};

export default ICTAssets;
