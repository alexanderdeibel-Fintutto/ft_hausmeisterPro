import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Download, Eye, Archive, CalendarRange } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function InvoiceArchive() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClient, setFilterClient] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [sortBy, setSortBy] = useState('invoice_date');

  const { data: archivedInvoices = [] } = useQuery({
    queryKey: ['archivedInvoices'],
    queryFn: () => base44.entities.Invoice.filter({ is_archived: true }, '-invoice_date', 1000)
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  // Eindeutige Jahre extrahieren
  const years = [...new Set(archivedInvoices.map(inv => 
    new Date(inv.invoice_date).getFullYear()
  ))].sort((a, b) => b - a);

  // Filtern und Suchen
  const filteredInvoices = archivedInvoices.filter(invoice => {
    const client = clients.find(c => c.id === invoice.client_id);
    const matchesSearch = searchTerm === '' || 
      invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesClient = filterClient === 'all' || invoice.client_id === filterClient;
    
    const matchesYear = filterYear === 'all' || 
      new Date(invoice.invoice_date).getFullYear().toString() === filterYear;

    return matchesSearch && matchesClient && matchesYear;
  });

  // Sortieren
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    if (sortBy === 'invoice_date') {
      return new Date(b.invoice_date) - new Date(a.invoice_date);
    } else if (sortBy === 'total_amount') {
      return b.total_amount - a.total_amount;
    } else if (sortBy === 'invoice_number') {
      return b.invoice_number.localeCompare(a.invoice_number);
    }
    return 0;
  });

  // Statistiken
  const totalAmount = filteredInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const avgAmount = filteredInvoices.length > 0 ? totalAmount / filteredInvoices.length : 0;

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Rechnungsarchiv">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Archive className="w-8 h-8" />
                Rechnungsarchiv
              </h1>
              <p className="text-gray-600 mt-1">
                {filteredInvoices.length} archivierte Rechnung{filteredInvoices.length !== 1 ? 'en' : ''}
              </p>
            </div>
          </div>

          {/* Statistiken */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Anzahl</p>
                <p className="text-2xl font-bold">{filteredInvoices.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Gesamtsumme</p>
                <p className="text-2xl font-bold text-green-600">{totalAmount.toFixed(2)} €</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Durchschnitt</p>
                <p className="text-2xl font-bold">{avgAmount.toFixed(2)} €</p>
              </CardContent>
            </Card>
          </div>

          {/* Filter und Suche */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Suche nach Nummer oder Kunde..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterClient} onValueChange={setFilterClient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Kunde filtern..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Kunden</SelectItem>
                    {clients.map(client => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterYear} onValueChange={setFilterYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="Jahr filtern..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Jahre</SelectItem>
                    {years.map(year => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sortieren nach..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="invoice_date">Datum (neueste zuerst)</SelectItem>
                    <SelectItem value="total_amount">Betrag (höchste zuerst)</SelectItem>
                    <SelectItem value="invoice_number">Rechnungsnummer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Rechnungsliste */}
          {sortedInvoices.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Archive className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {archivedInvoices.length === 0 ? 'Noch keine archivierten Rechnungen' : 'Keine Ergebnisse'}
                </h3>
                <p className="text-gray-600">
                  {archivedInvoices.length === 0 
                    ? 'Bezahlte Rechnungen werden automatisch archiviert.'
                    : 'Versuchen Sie andere Suchbegriffe oder Filter.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {sortedInvoices.map(invoice => {
                const client = clients.find(c => c.id === invoice.client_id);
                return (
                  <Card key={invoice.id} className="hover:shadow-md transition">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{invoice.invoice_number}</h3>
                            <Badge className="bg-green-100 text-green-700">
                              Bezahlt
                            </Badge>
                            {invoice.payment_date && (
                              <span className="text-xs text-gray-500">
                                Bezahlt am {format(new Date(invoice.payment_date), 'dd.MM.yyyy', { locale: de })}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>{client?.name || 'Kunde unbekannt'}</span>
                            <span className="flex items-center gap-1">
                              <CalendarRange className="w-4 h-4" />
                              {format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })}
                            </span>
                            <span className="font-semibold text-gray-900">
                              {invoice.total_amount.toFixed(2)} €
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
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
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}