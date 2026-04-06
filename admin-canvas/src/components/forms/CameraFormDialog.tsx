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
import { Switch } from '@/components/ui/switch';
import { SecurityCamera } from '@/services/securityService';

interface CameraFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialData?: SecurityCamera | null;
    onSubmit: (data: any) => Promise<void>;
}

export function CameraFormDialog({
    open,
    onOpenChange,
    initialData,
    onSubmit,
}: CameraFormDialogProps) {
    const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<Partial<SecurityCamera>>({
        defaultValues: {
            status: 'Online',
            protocol: 'RTSP',
            port: 554,
        }
    });

    React.useEffect(() => {
        if (open) {
            reset(initialData || {
                status: 'Online',
                protocol: 'RTSP',
                port: 554,
                maintenance_mode: false
            });
        }
    }, [open, initialData, reset]);

    // Watch protocol to adjust default port if needed
    const protocol = watch('protocol');
    React.useEffect(() => {
        if (protocol === 'HTTP' || protocol === 'ONVIF') setValue('port', 80);
        else if (protocol === 'HTTPS') setValue('port', 443);
        else if (protocol === 'RTSP') setValue('port', 554);
    }, [protocol, setValue]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {initialData ? 'Edit Camera Configuration' : 'Add New Camera'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Camera Name</Label>
                            <Input id="name" {...register('name', { required: 'Name is required' })} placeholder="Main Entrance Cam" />
                            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="location">Location / Zone</Label>
                            <Input id="location" {...register('location', { required: 'Location is required' })} placeholder="Building A, Lobby" />
                        </div>
                    </div>

                    {/* Network Configuration */}
                    <div className="border rounded-md p-4 space-y-4 bg-muted/20">
                        <h4 className="font-semibold text-sm text-muted-foreground">Network Configuration</h4>
                        <div className="grid grid-cols-12 gap-4">
                            <div className="col-span-3 space-y-2">
                                <Label>Protocol</Label>
                                <Select
                                    onValueChange={(val) => setValue('protocol', val as any)}
                                    defaultValue={initialData?.protocol || 'RTSP'}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Protocol" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="RTSP">RTSP</SelectItem>
                                        <SelectItem value="ONVIF">ONVIF</SelectItem>
                                        <SelectItem value="HTTP">HTTP</SelectItem>
                                        <SelectItem value="HTTPS">HTTPS</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-6 space-y-2">
                                <Label htmlFor="ip_address">IP Address / Hostname</Label>
                                <Input id="ip_address" {...register('ip_address', { required: 'IP is required' })} placeholder="192.168.1.100" />
                            </div>
                            <div className="col-span-3 space-y-2">
                                <Label htmlFor="port">Port</Label>
                                <Input id="port" type="number" {...register('port', { valueAsNumber: true })} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="stream_url">Stream Path</Label>
                            <Input id="stream_url" {...register('stream_url')} placeholder="/live/ch0 (Auto-appended to base URL)" />
                            <p className="text-xs text-muted-foreground">Full URL will be constructed as: protocol://user:pass@ip:port/stream_path</p>
                        </div>
                    </div>

                    {/* Authentication */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input id="username" {...register('username')} placeholder="admin" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" {...register('password')} placeholder="••••••••" />
                        </div>
                    </div>

                    {/* Device Details */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="model">Device Model</Label>
                            <Input id="model" {...register('model')} placeholder="Hikvision DS-2CD..." />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="firmware_version">Firmware Version</Label>
                            <Input id="firmware_version" {...register('firmware_version')} placeholder="v5.7.1" />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : initialData ? 'Update Configuration' : 'Add Camera'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
