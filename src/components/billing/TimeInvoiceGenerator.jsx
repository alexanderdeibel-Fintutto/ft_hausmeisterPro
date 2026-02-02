import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { FileText, Download } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function TimeInvoiceGenerator() {
    const [selectedProject, setSelectedProject] = useState('');
    const [periodStart, setPeriodStart] = useState('');
    const [periodEnd, setPeriodEnd] = useState('');
    const [clientName, setClientName] = useState('');
    const queryClient = useQueryClient();

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries', selectedProject, periodStart, periodEnd],
        queryFn: async () => {
            if (!selectedProject || !periodStart || !periodEnd) return [];
            const entries = await base44.entities.TimeEntry.filter({ 
                project_id: selectedProject 
            }, '-start_time', 1000);
            return entries.filter(e => 
                e.start_time >= periodStart && e.start_time <= periodEnd
            );
        },
        enabled: !!selectedProject && !!periodStart && !!periodEnd
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const createInvoiceMutation = useMutation({
        mutationFn: (data) => base44.entities.Invoice.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['invoices']);
            toast.success('Rechnung erstellt');
        }
    });

    const generateInvoice = async () => {
        if (!selectedProject || !periodStart || !periodEnd || !clientName) {
            toast.error('Bitte alle Felder ausfüllen');
            return;
        }

        // Gruppiere Einträge nach Benutzer
        const userGroups = {};
        let totalHours = 0;
        let totalAmount = 0;

        timeEntries.forEach(entry => {
            if (!userGroups[entry.user_email]) {
                userGroups[entry.user_email] = { hours: 0, entries: [] };
            }
            userGroups[entry.user_email].hours += entry.duration_minutes / 60;
            userGroups[entry.user_email].entries.push(entry);
        });

        // Erstelle Rechnungspositionen
        const lineItems = Object.entries(userGroups).map(([email, data]) => {
            const user = users.find(u => u.email === email);
            const rate = user?.hourly_rate || 50;
            const hours = data.hours;
            const amount = hours * rate;
            
            totalHours += hours;
            totalAmount += amount;

            return {
                description: `${user?.full_name || email} - Projektarbeit`,
                hours: Math.round(hours * 100) / 100,
                rate,
                amount: Math.round(amount * 100) / 100
            };
        });

        const invoiceNumber = `INV-${Date.now()}`;
        
        await createInvoiceMutation.mutateAsync({
            invoice_number: invoiceNumber,
            project_id: selectedProject,
            client_name: clientName,
            period_start: periodStart,
            period_end: periodEnd,
            total_hours: Math.round(totalHours * 100) / 100,
            total_amount: Math.round(totalAmount * 100) / 100,
            status: 'draft',
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            line_items: lineItems
        });
    };

    const previewTotal = timeEntries.reduce((sum, entry) => {
        const user = users.find(u => u.email === entry.user_email);
        const rate = user?.hourly_rate || 50;
        return sum + (entry.duration_minutes / 60) * rate;
    }, 0);

    const previewHours = timeEntries.reduce((sum, entry) => 
        sum + entry.duration_minutes / 60, 0
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Rechnung erstellen
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label>Projekt</Label>
                        <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger>
                                <SelectValue placeholder="Projekt wählen" />
                            </SelectTrigger>
                            <SelectContent>
                                {projects.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label>Kundenname</Label>
                        <Input
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Kunde"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label>Zeitraum von</Label>
                        <Input
                            type="date"
                            value={periodStart}
                            onChange={(e) => setPeriodStart(e.target.value)}
                        />
                    </div>
                    <div>
                        <Label>Zeitraum bis</Label>
                        <Input
                            type="date"
                            value={periodEnd}
                            onChange={(e) => setPeriodEnd(e.target.value)}
                        />
                    </div>
                </div>

                {timeEntries.length > 0 && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-semibold mb-2">Vorschau</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="text-gray-600">Erfasste Stunden:</span>
                            <span className="font-medium">{Math.round(previewHours * 100) / 100} h</span>
                            <span className="text-gray-600">Gesamtbetrag:</span>
                            <span className="font-medium">{Math.round(previewTotal * 100) / 100} €</span>
                        </div>
                    </div>
                )}

                <Button onClick={generateInvoice} className="w-full">
                    Rechnung erstellen
                </Button>
            </CardContent>
        </Card>
    );
}