import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, FileText, Clock, CheckCircle, XCircle, Edit2, Eye, Download, Settings, Archive } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Invoices() {
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const allInvoices = await base44.entities.Invoice.list('-created_date');
      return allInvoices.filter(inv => !inv.is_archived);
    }
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const getClient = (clientId) => {
    return clients.find(c => c.id === clientId);
  };

  const filteredInvoices = statusFilter === 'all' 
    ? invoices 
    : invoices.filter(inv => inv.status === statusFilter);

  const statusConfig = {
    draft: { label: 'Entwurf', color: 'bg-gray-100 text-gray-700', icon: FileText },
    sent: { label: 'Versendet', color: 'bg-blue-100 text-blue-700', icon: Clock },
    paid: { label: 'Bezahlt', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    overdue: { label: 'Überfällig', color: 'bg-red-100 text-red-700', icon: XCircle },
    cancelled: { label: 'Storniert', color: 'bg-gray-100 text-gray-700', icon: XCircle }
  };

  const totalRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

  const pendingRevenue = invoices
    .filter(inv => inv.status === 'sent' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Rechnungsmanagement">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Rechnungen</h1>
            <div className="flex gap-2">
              <Link to={createPageUrl('InvoiceArchive')}>
                <Button variant="outline">
                  <Archive className="w-5 h-5 mr-2" />
                  Archiv
                </Button>
              </Link>
              <Link to={createPageUrl('InvoiceTemplates')}>
                <Button variant="outline">
                  <Settings className="w-5 h-5 mr-2" />
                  Vorlagen
                </Button>
              </Link>
              <Link to={createPageUrl('CreateInvoice')}>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-5 h-5 mr-2" />
                  Neue Rechnung
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Gesamtumsatz</p>
                    <p className="text-2xl font-bold text-green-600">{totalRevenue.toFixed(2)} €</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Ausstehend</p>
                    <p className="text-2xl font-bold text-orange-600">{pendingRevenue.toFixed(2)} €</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Rechnungen gesamt</p>
                    <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
                  </div>
                  <FileText className="w-8 h-8 text-gray-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-2">
            {['all', 'draft', 'sent', 'paid', 'overdue'].map(status => (
              <Button
                key={status}
                onClick={() => setStatusFilter(status)}
                variant={statusFilter === status ? 'default' : 'outline'}
                size="sm"
              >
                {status === 'all' ? 'Alle' : statusConfig[status].label}
              </Button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredInvoices.map(invoice => {
              const client = getClient(invoice.client_id);
              const StatusIcon = statusConfig[invoice.status]?.icon || FileText;

              return (
                <Card key={invoice.id} className="hover:shadow-md transition">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg text-gray-900">
                            {invoice.invoice_number || `INV-${invoice.id.slice(0, 8)}`}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded flex items-center gap-1 ${statusConfig[invoice.status]?.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {statusConfig[invoice.status]?.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          Kunde: <span className="font-medium">{client?.name || 'Unbekannt'}</span>
                        </p>
                        <div className="flex gap-4 text-sm text-gray-600">
                          <span>Datum: {format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })}</span>
                          <span>Fällig: {format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">{invoice.total_amount.toFixed(2)} €</p>
                        <p className="text-xs text-gray-600">inkl. {invoice.tax_rate}% MwSt.</p>
                        <div className="flex gap-1 mt-2">
                          <Link to={createPageUrl('InvoiceDetail') + `?id=${invoice.id}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={async () => {
                              try {
                                const response = await base44.functions.invoke('generateInvoicePDF', { invoiceId: invoice.id });
                                const blob = new Blob([response.data], { type: 'application/pdf' });
                                const url = window.URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `Rechnung_${invoice.invoice_number}.pdf`;
                                document.body.appendChild(a);
                                a.click();
                                window.URL.revokeObjectURL(url);
                                a.remove();
                              } catch (error) {
                                console.error('PDF download failed:', error);
                              }
                            }}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredInvoices.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {statusFilter === 'all' ? 'Noch keine Rechnungen' : 'Keine Rechnungen in dieser Kategorie'}
                </h3>
                <p className="text-gray-600 mb-4">Erstellen Sie Ihre erste Rechnung aus Ihren Zeiteinträgen.</p>
                <Link to={createPageUrl('CreateInvoice')}>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Erste Rechnung erstellen
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}