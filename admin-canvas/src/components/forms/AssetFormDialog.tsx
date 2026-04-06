import React from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ICTAsset } from '@/services/ictService';

interface AssetFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialData?: ICTAsset | null;
    onSubmit: (data: any) => Promise<void>;
}

export function AssetFormDialog({
    open,
    onOpenChange,
    initialData,
    onSubmit,
}: AssetFormDialogProps) {
    const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<Partial<ICTAsset>>();

    React.useEffect(() => {
        if (open) {
            reset(initialData || {
                status: 'Active',
                type: 'Desktop'
            });
        }
    }, [open, initialData, reset]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {initialData ? 'Edit Asset' : 'Add New Asset'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Asset Type</Label>
                            <Select
                                onValueChange={(val) => setValue('type', val)}
                                defaultValue={initialData?.type || 'Desktop'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Laptop">Laptop</SelectItem>
                                    <SelectItem value="Desktop">Desktop</SelectItem>
                                    <SelectItem value="Server">Server</SelectItem>
                                    <SelectItem value="Printer">Printer</SelectItem>
                                    <SelectItem value="Mobile">Mobile Device</SelectItem>
                                    <SelectItem value="Network">Network Gear</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="brand">Brand</Label>
                            <Input id="brand" {...register('brand', { required: 'Brand is required' })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="model">Model</Label>
                            <Input id="model" {...register('model', { required: 'Model is required' })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="serial_number">Serial Number</Label>
                            <Input id="serial_number" {...register('serial_number', { required: 'Serial # is required' })} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="assigned_to">Assigned To (Staff Name/ID)</Label>
                        <Input id="assigned_to" {...register('assigned_to')} placeholder="Unassigned" />
                    </div>

                    <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                            onValueChange={(val) => setValue('status', val as any)}
                            defaultValue={initialData?.status || 'Active'}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Repair">In Repair</SelectItem>
                                <SelectItem value="Storage">In Storage</SelectItem>
                                <SelectItem value="Retired">Retired</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Add Asset'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
