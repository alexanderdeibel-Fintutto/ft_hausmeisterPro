import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Download, Mail, Edit2, Eye, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import InvoicePreview from '../components/invoices/InvoicePreview';
import InvoiceSendDialog from '../components/invoices/InvoiceSendDialog';

export default function InvoiceDetail() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const invoiceId = urlParams.get('id');
  const [showSendDialog, setShowSendDialog] = useState(false);

  const { data: invoice } = useQuery({
    queryKey: ['invoice', invoiceId],
    queryFn: () => base44.entities.Invoice.get(invoiceId),
    enabled: !!invoiceId
  });

  const { data: client } = useQuery({
    queryKey: ['client', invoice?.client_id],
    queryFn: () => base44.entities.Client.get(invoice.client_id),
    enabled: !!invoice?.client_id
  });

  const { data: lineItems = [] } = useQuery({
    queryKey: ['invoiceLineItems', invoiceId],
    queryFn: () => base44.entities.InvoiceLineItem.filter({ invoice_id: invoiceId }),
    enabled: !!invoiceId
  });

  const { data: template } = useQuery({
    queryKey: ['invoiceTemplate', invoice?.template_id],
    queryFn: async () => {
      if (invoice.template_id) {
        return base44.entities.InvoiceTemplate.get(invoice.template_id);
      } else {
        const templates = await base44.entities.InvoiceTemplate.filter({ is_default: true });
        return templates[0];
      }
    },
    enabled: !!invoice
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status, payment_date, payment_method }) => {
      const data = { status };
      if (payment_date) data.payment_date = payment_date;
      if (payment_method) data.payment_method = payment_method;
      return base44.entities.Invoice.update(invoiceId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoice'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Status aktualisiert');
    }
  });

  const deleteInvoiceMutation = useMutation({
    mutationFn: async () => {
      await Promise.all(lineItems.map(item => base44.entities.InvoiceLineItem.delete(item.id)));
      await base44.entities.Invoice.delete(invoiceId);
    },
    onSuccess: () => {
      toast.success('Rechnung gelöscht');
      navigate(createPageUrl('Invoices'));
    }
  });

  const handleDownloadPDF = async () => {
    try {
      const response = await base44.functions.invoke('generateInvoicePDF', { invoiceId });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rechnung_${invoice.invoice_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      toast.success('PDF heruntergeladen');
    } catch (error) {
      console.error('PDF download failed:', error);
      toast.error('Fehler beim Download');
    }
  };

  const statusConfig = {
    draft: { label: 'Entwurf', color: 'bg-gray-100 text-gray-700' },
    sent: { label: 'Versendet', color: 'bg-blue-100 text-blue-700' },
    paid: { label: 'Bezahlt', color: 'bg-green-100 text-green-700' },
    overdue: { label: 'Überfällig', color: 'bg-red-100 text-red-700' },
    cancelled: { label: 'Storniert', color: 'bg-gray-100 text-gray-700' }
  };

  if (!invoice || !client) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
          <p>Lade Rechnung...</p>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Rechnungsdetails">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button onClick={() => navigate(createPageUrl('Invoices'))} variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Rechnung {invoice.invoice_number}
                </h1>
                <p className="text-sm text-gray-600">{client.name}</p>
              </div>
              <Badge className={statusConfig[invoice.status].color}>
                {statusConfig[invoice.status].label}
              </Badge>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={handleDownloadPDF}>
                <Download className="w-4 h-4 mr-2" />
                PDF
              </Button>
              {invoice.status !== 'paid' && (
                <>
                  <Button variant="outline" onClick={() => setShowSendDialog(true)}>
                    <Mail className="w-4 h-4 mr-2" />
                    Versenden
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={async () => {
                      try {
                        const response = await base44.functions.invoke('generatePaymentLink', { 
                          invoiceId: invoice.id 
                        });
                        navigator.clipboard.writeText(response.data.paymentUrl);
                        toast.success('Zahlungslink kopiert!');
                      } catch (error) {
                        toast.error('Fehler beim Erstellen des Links');
                      }
                    }}
                  >
                    Zahlungslink kopieren
                  </Button>
                </>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm('Rechnung wirklich löschen?')) {
                    deleteInvoiceMutation.mutate();
                  }
                }}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="preview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="preview">
                <Eye className="w-4 h-4 mr-2" />
                Vorschau
              </TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>

            <TabsContent value="preview">
              <InvoicePreview 
                invoice={invoice} 
                client={client} 
                lineItems={lineItems}
                template={template}
              />
            </TabsContent>

            <TabsContent value="details">
              <Card>
                <CardContent className="p-6 space-y-6">
                  {/* Status ändern */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Status ändern</h3>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(statusConfig).map(([status, config]) => (
                        <Button
                          key={status}
                          variant={invoice.status === status ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => {
                            if (status === 'paid') {
                              const paymentDate = prompt('Zahlungsdatum (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);
                              if (paymentDate) {
                                updateStatusMutation.mutate({
                                  status,
                                  payment_date: paymentDate,
                                  payment_method: 'bank_transfer'
                                });
                              }
                            } else {
                              updateStatusMutation.mutate({ status });
                            }
                          }}
                        >
                          {config.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Informationen */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-600">Rechnungsdatum</p>
                      <p className="font-medium">{format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Fälligkeitsdatum</p>
                      <p className="font-medium">{format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}</p>
                    </div>
                    {invoice.payment_date && (
                      <div>
                        <p className="text-sm text-gray-600">Bezahlt am</p>
                        <p className="font-medium">{format(new Date(invoice.payment_date), 'dd.MM.yyyy', { locale: de })}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-gray-600">Vorlage</p>
                      <p className="font-medium">{template?.name || 'Standard'}</p>
                    </div>
                  </div>

                  {/* Positionen */}
                  <div className="pt-4 border-t">
                    <h3 className="text-lg font-semibold mb-3">Positionen</h3>
                    <div className="space-y-2">
                      {lineItems.map((item, i) => (
                        <div key={i} className="flex justify-between p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium">{item.description}</p>
                            <p className="text-sm text-gray-600">
                              {item.quantity} × {item.unit_price.toFixed(2)} €
                            </p>
                          </div>
                          <p className="font-semibold">{item.total.toFixed(2)} €</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <InvoiceSendDialog
        invoice={invoice}
        client={client}
        open={showSendDialog}
        onOpenChange={setShowSendDialog}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['invoice'] });
          queryClient.invalidateQueries({ queryKey: ['invoices'] });
        }}
      />
      </FeatureGate>
    </AuthGuard>
  );
}