import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { FileText, Download, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function InvoiceList() {
    const queryClient = useQueryClient();

    const { data: invoices = [] } = useQuery({
        queryKey: ['invoices'],
        queryFn: () => base44.entities.Invoice.list('-created_date', 100)
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, status }) => base44.entities.Invoice.update(id, { status }),
        onSuccess: () => {
            queryClient.invalidateQueries(['invoices']);
            toast.success('Status aktualisiert');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Invoice.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['invoices']);
            toast.success('Rechnung gelöscht');
        }
    });

    const statusColors = {
        draft: 'bg-gray-100 text-gray-800',
        sent: 'bg-blue-100 text-blue-800',
        paid: 'bg-green-100 text-green-800',
        overdue: 'bg-red-100 text-red-800'
    };

    const statusLabels = {
        draft: 'Entwurf',
        sent: 'Versendet',
        paid: 'Bezahlt',
        overdue: 'Überfällig'
    };

    if (invoices.length === 0) {
        return (
            <Card>
                <CardContent className="p-8 text-center text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>Noch keine Rechnungen erstellt</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Rechnungen</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {invoices.map(invoice => (
                        <div key={invoice.id} className="p-4 border rounded-lg">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <h4 className="font-semibold">{invoice.invoice_number}</h4>
                                        <Badge className={statusColors[invoice.status]}>
                                            {statusLabels[invoice.status]}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-gray-600">{invoice.client_name}</p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span>
                                            {format(new Date(invoice.period_start), 'dd.MM.yyyy', { locale: de })} - {format(new Date(invoice.period_end), 'dd.MM.yyyy', { locale: de })}
                                        </span>
                                        <span>•</span>
                                        <span>{invoice.total_hours} h</span>
                                        <span>•</span>
                                        <span className="font-semibold text-gray-900">{invoice.total_amount} €</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    {invoice.status === 'draft' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => updateMutation.mutate({ id: invoice.id, status: 'sent' })}
                                        >
                                            Versenden
                                        </Button>
                                    )}
                                    {invoice.status === 'sent' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => updateMutation.mutate({ id: invoice.id, status: 'paid' })}
                                        >
                                            Als bezahlt markieren
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => deleteMutation.mutate(invoice.id)}
                                    >
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}