import React from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { useQuery } from '@tanstack/react-query';

export default function InvoiceTemplatePreview() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const templateId = urlParams.get('id');

  const { data: template } = useQuery({
    queryKey: ['invoiceTemplate', templateId],
    queryFn: () => base44.entities.InvoiceTemplate.get(templateId),
    enabled: !!templateId
  });

  if (!template) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
          <p>Vorlage wird geladen...</p>
        </div>
      </AuthGuard>
    );
  }

  // Beispiel-Rechnung für Vorschau
  const sampleInvoice = {
    invoice_number: 'INV-2026-0001',
    invoice_date: '2026-01-21',
    due_date: '2026-02-04',
    client: {
      name: 'Musterkunde GmbH',
      address: 'Kundenstraße 456\n54321 Kundenstadt'
    },
    items: [
      { description: 'Hausmeister-Service Januar', quantity: 20, unit_price: 50, total: 1000 },
      { description: 'Reparaturarbeiten', quantity: 5, unit_price: 75, total: 375 }
    ],
    subtotal: 1375,
    tax_rate: 19,
    tax_amount: 261.25,
    total: 1636.25
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Button onClick={() => navigate(createPageUrl('InvoiceTemplates'))} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Zurück
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Als PDF
            </Button>
          </div>

          <Card className="p-12" style={{ fontFamily: template.font_family }}>
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                {template.logo_url && (
                  <img src={template.logo_url} alt="Logo" className="h-16 mb-4" />
                )}
                <h1 className="text-3xl font-bold mb-2" style={{ color: template.color_primary }}>
                  {template.company_name}
                </h1>
                <div className="text-sm whitespace-pre-line" style={{ color: template.color_secondary }}>
                  {template.company_address}
                </div>
                {template.company_email && (
                  <p className="text-sm" style={{ color: template.color_secondary }}>
                    {template.company_email}
                  </p>
                )}
                {template.company_phone && (
                  <p className="text-sm" style={{ color: template.color_secondary }}>
                    {template.company_phone}
                  </p>
                )}
              </div>
              <div className="text-right">
                <h2 className="text-2xl font-bold mb-2" style={{ color: template.color_primary }}>
                  RECHNUNG
                </h2>
                <p className="text-sm" style={{ color: template.color_secondary }}>
                  Nr. {sampleInvoice.invoice_number}
                </p>
                <p className="text-sm" style={{ color: template.color_secondary }}>
                  Datum: {sampleInvoice.invoice_date}
                </p>
              </div>
            </div>

            {template.header_text && (
              <div className="mb-8 p-4 bg-gray-50 rounded">
                <p className="text-sm">{template.header_text}</p>
              </div>
            )}

            {/* Kunde */}
            <div className="mb-8">
              <p className="font-semibold mb-1">Rechnungsempfänger:</p>
              <div className="text-sm whitespace-pre-line">
                {sampleInvoice.client.name}
                {'\n'}
                {sampleInvoice.client.address}
              </div>
            </div>

            {/* Positionen */}
            <table className="w-full mb-8">
              <thead>
                <tr style={{ backgroundColor: template.color_primary, color: 'white' }}>
                  <th className="text-left p-3">Beschreibung</th>
                  <th className="text-right p-3">Menge</th>
                  <th className="text-right p-3">Einzelpreis</th>
                  <th className="text-right p-3">Gesamt</th>
                </tr>
              </thead>
              <tbody>
                {sampleInvoice.items.map((item, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-3">{item.description}</td>
                    <td className="text-right p-3">{item.quantity}</td>
                    <td className="text-right p-3">{item.unit_price.toFixed(2)} €</td>
                    <td className="text-right p-3 font-semibold">{item.total.toFixed(2)} €</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summen */}
            <div className="flex justify-end mb-8">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span>Zwischensumme:</span>
                  <span className="font-semibold">{sampleInvoice.subtotal.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between">
                  <span>MwSt. ({sampleInvoice.tax_rate}%):</span>
                  <span className="font-semibold">{sampleInvoice.tax_amount.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-xl font-bold pt-2 border-t-2" style={{ borderColor: template.color_primary }}>
                  <span>Gesamtbetrag:</span>
                  <span style={{ color: template.color_primary }}>{sampleInvoice.total.toFixed(2)} €</span>
                </div>
              </div>
            </div>

            {/* Zahlungsbedingungen */}
            {template.payment_terms && (
              <div className="mb-6 p-4 bg-gray-50 rounded">
                <p className="font-semibold mb-1">Zahlungsbedingungen:</p>
                <p className="text-sm">{template.payment_terms}</p>
              </div>
            )}

            {/* Bankdaten */}
            {template.bank_iban && (
              <div className="mb-6 p-4 border rounded" style={{ borderColor: template.color_primary }}>
                <p className="font-semibold mb-2">Bankverbindung:</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {template.bank_name && <p>Bank: {template.bank_name}</p>}
                  {template.bank_iban && <p>IBAN: {template.bank_iban}</p>}
                  {template.bank_bic && <p>BIC: {template.bank_bic}</p>}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="border-t pt-4 text-center text-xs" style={{ color: template.color_secondary }}>
              {template.footer_text && <p className="mb-2">{template.footer_text}</p>}
              {template.company_tax_id && <p>Steuernummer: {template.company_tax_id}</p>}
            </div>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}