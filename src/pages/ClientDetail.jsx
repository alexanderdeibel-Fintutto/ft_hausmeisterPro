import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Mail, Phone, MapPin, Edit2, Download } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const categoryColors = {
  Standard: 'bg-gray-100 text-gray-800',
  Premium: 'bg-blue-100 text-blue-800',
  VIP: 'bg-purple-100 text-purple-800',
  Inactive: 'bg-red-100 text-red-800'
};

const statusConfig = {
  draft: { label: 'Entwurf', color: 'bg-gray-100 text-gray-700' },
  sent: { label: 'Versendet', color: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Bezahlt', color: 'bg-green-100 text-green-700' },
  overdue: { label: 'Überfällig', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Storniert', color: 'bg-gray-100 text-gray-700' }
};

export default function ClientDetail() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get('id');

  const { data: client } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => base44.entities.Client.get(clientId),
    enabled: !!clientId
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['clientInvoices', clientId],
    queryFn: () => base44.entities.Invoice.filter({ client_id: clientId }),
    enabled: !!clientId
  });

  const { data: timeEntries = [] } = useQuery({
    queryKey: ['clientTimeEntries', clientId],
    queryFn: async () => {
      const tasks = await base44.entities.Task.filter({});
      const entries = await base44.entities.TimeEntry.list('-created_date');
      
      // Filter entries for tasks related to this client (would need task.client_id field)
      return entries;
    },
    enabled: !!clientId
  });

  if (!client) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
          <p>Lade Kundendetails...</p>
        </div>
      </AuthGuard>
    );
  }

  const totalRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

  const pendingRevenue = invoices
    .filter(inv => inv.status === 'sent' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

  const totalInvoices = invoices.length;
  const paidInvoices = invoices.filter(inv => inv.status === 'paid').length;
  const openInvoices = invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').length;

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Kundendetails">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button onClick={() => navigate(createPageUrl('Clients'))} variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
                {client.contact_person && (
                  <p className="text-sm text-gray-600">{client.contact_person}</p>
                )}
              </div>
              {client.category && (
                <Badge className={categoryColors[client.category]}>
                  {client.category}
                </Badge>
              )}
              {!client.is_active && (
                <Badge className="bg-red-100 text-red-800">Inaktiv</Badge>
              )}
            </div>
          </div>

          {/* Kontaktinformationen */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {client.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">E-Mail</p>
                      <a href={`mailto:${client.email}`} className="text-blue-600 hover:underline">
                        {client.email}
                      </a>
                    </div>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Telefon</p>
                      <a href={`tel:${client.phone}`} className="text-blue-600 hover:underline">
                        {client.phone}
                      </a>
                    </div>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Adresse</p>
                      <p className="whitespace-pre-line text-sm">{client.address}</p>
                    </div>
                  </div>
                )}
                {client.tax_id && (
                  <div>
                    <p className="text-sm text-gray-600">Steuernummer</p>
                    <p className="font-medium">{client.tax_id}</p>
                  </div>
                )}
                {client.hourly_rate && (
                  <div>
                    <p className="text-sm text-gray-600">Stundensatz</p>
                    <p className="font-medium">{client.hourly_rate.toFixed(2)} €/h</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Statistiken */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Rechnungen gesamt</p>
                <p className="text-2xl font-bold mt-1">{totalInvoices}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Bezahlt</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{paidInvoices}</p>
                <p className="text-xs text-gray-500 mt-1">{totalRevenue.toFixed(2)} €</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Offen</p>
                <p className="text-2xl font-bold text-orange-600 mt-1">{openInvoices}</p>
                <p className="text-xs text-gray-500 mt-1">{pendingRevenue.toFixed(2)} €</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Gesamtumsatz</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {(totalRevenue + pendingRevenue).toFixed(2)} €
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="invoices" className="space-y-6">
            <TabsList>
              <TabsTrigger value="invoices">Rechnungen ({totalInvoices})</TabsTrigger>
              <TabsTrigger value="notes">Notizen</TabsTrigger>
            </TabsList>

            <TabsContent value="invoices">
              <div className="space-y-3">
                {invoices.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <p className="text-gray-600">Noch keine Rechnungen für diesen Kunden</p>
                    </CardContent>
                  </Card>
                ) : (
                  invoices.map(invoice => (
                    <Card key={invoice.id} className="hover:shadow-md transition">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-gray-900">
                                {invoice.invoice_number}
                              </h3>
                              <Badge className={statusConfig[invoice.status]?.color}>
                                {statusConfig[invoice.status]?.label}
                              </Badge>
                            </div>
                            <div className="text-sm text-gray-600">
                              <span>Datum: {format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })} • </span>
                              <span>Fällig: {format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900">
                              {invoice.total_amount.toFixed(2)} €
                            </p>
                            <button
                              onClick={() => navigate(createPageUrl('InvoiceDetail') + `?id=${invoice.id}`)}
                              className="text-sm text-blue-600 hover:underline mt-1"
                            >
                              Details anzeigen
                            </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardContent className="p-6">
                  {client.notes ? (
                    <p className="whitespace-pre-wrap text-gray-700">{client.notes}</p>
                  ) : (
                    <p className="text-gray-600">Keine Notizen vorhanden</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}