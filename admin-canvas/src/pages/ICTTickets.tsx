import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { ictService, ICTTicket } from '../services/ictService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Wifi, Plus, Trash2 } from 'lucide-react';
import { TicketFormDialog } from '../components/forms/TicketFormDialog';
import { useToast } from "@/components/ui/use-toast";

const ICTTickets = () => {
    const [tickets, setTickets] = useState<ICTTicket[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<ICTTicket | null>(null);
    const { toast } = useToast();

    const fetchTickets = async () => {
        try {
            const response = await ictService.getTickets();
            setTickets(response.data || []);
        } catch (error) {
            console.error("Failed to fetch tickets", error);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handleSubmit = async (data: any) => {
        try {
            if (selectedTicket) {
                await ictService.updateTicket(selectedTicket.id, data);
                toast({ title: "Updated", description: "Ticket updated successfully." });
            } else {
                await ictService.addTicket(data);
                toast({ title: "Created", description: "Support ticket created." });
            }
            setModalOpen(false);
            fetchTickets();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to save ticket." });
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); // Prevent card click opening edit modal
        if (!confirm("Are you sure you want to delete this ticket?")) return;
        try {
            await ictService.deleteTicket(id);
            toast({ title: "Success", description: "Ticket deleted." });
            fetchTickets();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to delete ticket." });
        }
    };

    return (
        <AdminLayout title="ICT Support Tickets" subtitle="Helpdesk & Issue Tracking">
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    {/* Filters could go here */}
                    <div className="flex gap-2 ml-auto">
                        <Button onClick={() => { setSelectedTicket(null); setModalOpen(true); }} className="gap-2">
                            <Plus className="w-4 h-4" /> Open Ticket
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {tickets.map((ticket) => (
                        <Card key={ticket.id} className="cursor-pointer hover:border-primary/50 group" onClick={() => { setSelectedTicket(ticket); setModalOpen(true); }}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{ticket.ticket_id}</span>
                                            <h3 className="font-semibold text-lg">{ticket.issue_type}</h3>
                                            <Badge variant={ticket.priority === 'High' ? 'destructive' : ticket.priority === 'Medium' ? 'default' : 'outline'}>
                                                {ticket.priority}
                                            </Badge>
                                        </div>
                                        <p className="text-muted-foreground">{ticket.description}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-2">
                                            <Badge variant={ticket.status === 'Open' ? 'default' : ticket.status === 'Resolved' ? 'secondary' : 'outline'} className="uppercase">
                                                {ticket.status}
                                            </Badge>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={(e) => handleDelete(e, ticket.id)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <span className="text-xs text-muted-foreground">{new Date(ticket.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {tickets.length === 0 && (
                        <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                            No tickets found.
                        </div>
                    )}
                </div>
            </div>

            <TicketFormDialog
                open={modalOpen}
                onOpenChange={setModalOpen}
                initialData={selectedTicket}
                onSubmit={handleSubmit}
            />
        </AdminLayout>
    );
};

export default ICTTickets;
