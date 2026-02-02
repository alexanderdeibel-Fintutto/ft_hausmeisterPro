import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Clock, CheckCircle, Euro, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function ClientPortal() {
  const [token, setToken] = useState('');
  const [client, setClient] = useState(null);
  const [session, setSession] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [lineItems, setLineItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');
    
    if (urlToken) {
      setToken(urlToken);
      authenticateWithToken(urlToken);
    } else {
      const savedToken = localStorage.getItem('client_portal_token');
      if (savedToken) {
        setToken(savedToken);
        authenticateWithToken(savedToken);
      } else {
        setLoading(false);
      }
    }
  }, []);

  const authenticateWithToken = async (authToken) => {
    try {
      const sessions = await base44.entities.ClientSession.filter({ token: authToken, is_active: true });
      
      if (sessions.length === 0) {
        toast.error('Ungültiger oder abgelaufener Zugangslink');
        setLoading(false);
        return;
      }

      const sessionData = sessions[0];
      
      // Prüfe ob abgelaufen
      if (new Date(sessionData.expires_at) < new Date()) {
        toast.error('Dieser Zugangslink ist abgelaufen');
        setLoading(false);
        return;
      }

      setSession(sessionData);
      localStorage.setItem('client_portal_token', authToken);

      // Kunde laden
      const clientData = await base44.entities.Client.get(sessionData.client_id);
      setClient(clientData);

      // Rechnungen laden
      const clientInvoices = await base44.entities.Invoice.filter({ client_id: sessionData.client_id });
      setInvoices(clientInvoices.sort((a, b) => new Date(b.invoice_date) - new Date(a.invoice_date)));

      setLoading(false);
    } catch (error) {
      console.error('Authentication error:', error);
      toast.error('Fehler bei der Anmeldung');
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('client_portal_token');
    setToken('');
    setClient(null);
    setSession(null);
    setInvoices([]);
  };

  const loadInvoiceDetails = async (invoice) => {
    setSelectedInvoice(invoice);
    const items = await base44.entities.InvoiceLineItem.filter({ invoice_id: invoice.id });
    setLineItems(items);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laden...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Kundenportal</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Um auf Ihre Rechnungen zuzugreifen, benötigen Sie einen Zugangslink.
              Dieser wurde Ihnen per E-Mail zugesendet.
            </p>
            <p className="text-sm text-gray-500">
              Bitte wenden Sie sich an Ihren Dienstleister, falls Sie keinen Zugangslink erhalten haben.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusConfig = {
    draft: { label: 'Entwurf', color: 'bg-gray-100 text-gray-700' },
    sent: { label: 'Offen', color: 'bg-blue-100 text-blue-700' },
    paid: { label: 'Bezahlt', color: 'bg-green-100 text-green-700' },
    overdue: { label: 'Überfällig', color: 'bg-red-100 text-red-700' },
    cancelled: { label: 'Storniert', color: 'bg-gray-100 text-gray-700' }
  };

  const totalAmount = invoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const paidAmount = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total_amount, 0);
  const outstandingAmount = invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').reduce((sum, inv) => sum + inv.total_amount, 0);

  if (selectedInvoice) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Button onClick={() => setSelectedInvoice(null)} variant="outline">
              ← Zurück zur Übersicht
            </Button>
            <Button onClick={handleLogout} variant="ghost">
              Abmelden
            </Button>
          </div>

          <Card>
            <CardContent className="p-8">
              <div className="flex justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Rechnung {selectedInvoice.invoice_number}
                  </h1>
                  <span className={`text-sm px-3 py-1 rounded ${statusConfig[selectedInvoice.status].color}`}>
                    {statusConfig[selectedInvoice.status].label}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Rechnungsdatum</p>
                  <p className="text-lg font-semibold">
                    {format(new Date(selectedInvoice.invoice_date), 'dd.MM.yyyy', { locale: de })}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Fällig am</p>
                  <p className="text-lg font-semibold">
                    {format(new Date(selectedInvoice.due_date), 'dd.MM.yyyy', { locale: de })}
                  </p>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="font-semibold mb-2">Rechnungsempfänger</h3>
                <p className="text-gray-700">{client.name}</p>
                {client.address && <p className="text-sm text-gray-600 whitespace-pre-line">{client.address}</p>}
              </div>

              <div className="border-t border-b py-4 mb-6">
                <table className="w-full">
                  <thead>
                    <tr className="text-left">
                      <th className="pb-2 text-sm font-semibold">Beschreibung</th>
                      <th className="pb-2 text-sm font-semibold text-right">Menge</th>
                      <th className="pb-2 text-sm font-semibold text-right">Einzelpreis</th>
                      <th className="pb-2 text-sm font-semibold text-right">Gesamt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item, index) => (
                      <tr key={index} className="border-t">
                        <td className="py-3">{item.description}</td>
                        <td className="py-3 text-right">{item.quantity}</td>
                        <td className="py-3 text-right">{item.unit_price.toFixed(2)} €</td>
                        <td className="py-3 text-right font-semibold">{item.total.toFixed(2)} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span>Zwischensumme (netto):</span>
                    <span className="font-semibold">{selectedInvoice.subtotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between">
                    <span>MwSt. ({selectedInvoice.tax_rate}%):</span>
                    <span className="font-semibold">{selectedInvoice.tax_amount.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold pt-2 border-t">
                    <span>Gesamtbetrag:</span>
                    <span className="text-blue-600">{selectedInvoice.total_amount.toFixed(2)} €</span>
                  </div>
                </div>
              </div>

              {selectedInvoice.notes && (
                <div className="mt-8 pt-8 border-t">
                  <h3 className="font-semibold mb-2">Zahlungshinweise</h3>
                  <p className="text-sm text-gray-600">{selectedInvoice.notes}</p>
                </div>
              )}

              {selectedInvoice.status === 'paid' && selectedInvoice.payment_date && (
                <div className="mt-6 p-4 bg-green-50 rounded border border-green-200">
                  <p className="text-green-800 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Bezahlt am {format(new Date(selectedInvoice.payment_date), 'dd.MM.yyyy', { locale: de })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Willkommen, {client.name}</h1>
            <p className="text-gray-600">Hier finden Sie eine Übersicht Ihrer Rechnungen</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Abmelden
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Gesamtumsatz</p>
                  <p className="text-2xl font-bold text-gray-900">{totalAmount.toFixed(2)} €</p>
                </div>
                <Euro className="w-8 h-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Bezahlt</p>
                  <p className="text-2xl font-bold text-green-600">{paidAmount.toFixed(2)} €</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Offen</p>
                  <p className="text-2xl font-bold text-orange-600">{outstandingAmount.toFixed(2)} €</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ihre Rechnungen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {invoices.map(invoice => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded hover:bg-gray-100 transition cursor-pointer"
                  onClick={() => loadInvoiceDetails(invoice)}
                >
                  <div className="flex items-center gap-4">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-semibold text-gray-900">{invoice.invoice_number}</p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs px-3 py-1 rounded ${statusConfig[invoice.status].color}`}>
                      {statusConfig[invoice.status].label}
                    </span>
                    <p className="text-lg font-bold text-gray-900">{invoice.total_amount.toFixed(2)} €</p>
                  </div>
                </div>
              ))}
            </div>

            {invoices.length === 0 && (
              <p className="text-center text-gray-600 py-8">Noch keine Rechnungen vorhanden</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}