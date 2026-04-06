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
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ICTTicket } from '@/services/ictService';

interface TicketFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialData?: ICTTicket | null;
    onSubmit: (data: any) => Promise<void>;
}

export function TicketFormDialog({
    open,
    onOpenChange,
    initialData,
    onSubmit,
}: TicketFormDialogProps) {
    const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<Partial<ICTTicket>>();

    React.useEffect(() => {
        if (open) {
            reset(initialData || {
                priority: 'Medium',
                status: 'Open',
                issue_type: 'Software'
            });
        }
    }, [open, initialData, reset]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {initialData ? 'Update Ticket' : 'Open Support Ticket'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Issue Category</Label>
                            <Select
                                onValueChange={(val) => setValue('issue_type', val)}
                                defaultValue={initialData?.issue_type || 'Software'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Hardware">Hardware Failure</SelectItem>
                                    <SelectItem value="Software">Software/App Issue</SelectItem>
                                    <SelectItem value="Network">Network/Connectivity</SelectItem>
                                    <SelectItem value="Access">Account/Access</SelectItem>
                                    <SelectItem value="Printer">Printing</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select
                                onValueChange={(val) => setValue('priority', val as any)}
                                defaultValue={initialData?.priority || 'Medium'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Low">Low</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="High">High (Urgent)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description of Issue</Label>
                        <Textarea
                            id="description"
                            {...register('description', { required: 'Description is required' })}
                            placeholder="Please describe the problem in detail..."
                            className="min-h-[100px]"
                        />
                        {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
                    </div>

                    {initialData && (
                        <div className="space-y-2 bg-muted p-3 rounded-md">
                            <Label>Status Update</Label>
                            <Select
                                onValueChange={(val) => setValue('status', val as any)}
                                defaultValue={initialData.status}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Open">Open</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="Resolved">Resolved</SelectItem>
                                    <SelectItem value="Closed">Closed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : initialData ? 'Update Ticket' : 'Submit Ticket'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
