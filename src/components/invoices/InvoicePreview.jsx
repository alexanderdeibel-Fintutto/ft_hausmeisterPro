import React from 'react';
import { Card } from '@/components/ui/card';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function InvoicePreview({ invoice, client, lineItems, template }) {
  if (!invoice || !client) return null;

  const primaryColor = template?.color_primary || '#3b82f6';
  const secondaryColor = template?.color_secondary || '#64748b';
  const fontFamily = template?.font_family || 'Arial';

  return (
    <Card className="p-12 bg-white" style={{ fontFamily }}>
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          {template?.logo_url && (
            <img src={template.logo_url} alt="Logo" className="h-16 mb-4 object-contain" />
          )}
          <h1 className="text-3xl font-bold mb-2" style={{ color: primaryColor }}>
            {template?.company_name || 'Ihre Firma'}
          </h1>
          {template?.company_address && (
            <div className="text-sm whitespace-pre-line mb-2" style={{ color: secondaryColor }}>
              {template.company_address}
            </div>
          )}
          {template?.company_email && (
            <p className="text-sm" style={{ color: secondaryColor }}>
              {template.company_email}
            </p>
          )}
          {template?.company_phone && (
            <p className="text-sm" style={{ color: secondaryColor }}>
              {template.company_phone}
            </p>
          )}
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold mb-2" style={{ color: primaryColor }}>
            RECHNUNG
          </h2>
          <p className="text-sm mb-1" style={{ color: secondaryColor }}>
            Nr. {invoice.invoice_number}
          </p>
          <p className="text-sm mb-1" style={{ color: secondaryColor }}>
            Datum: {format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })}
          </p>
          <p className="text-sm" style={{ color: secondaryColor }}>
            Fällig: {format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}
          </p>
        </div>
      </div>

      {template?.header_text && (
        <div className="mb-8 p-4 bg-gray-50 rounded">
          <p className="text-sm">{template.header_text}</p>
        </div>
      )}

      {/* Kunde */}
      <div className="mb-8">
        <p className="font-semibold mb-2">Rechnungsempfänger:</p>
        <div className="text-sm">
          <p className="font-medium">{client.name}</p>
          {client.contact_person && <p>{client.contact_person}</p>}
          {client.address && (
            <div className="whitespace-pre-line mt-1">{client.address}</div>
          )}
        </div>
      </div>

      {/* Positionen */}
      <div className="mb-8">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: primaryColor, color: 'white' }}>
              <th className="text-left p-3">Beschreibung</th>
              <th className="text-right p-3">Menge</th>
              <th className="text-right p-3">Einzelpreis</th>
              <th className="text-right p-3">Gesamt</th>
            </tr>
          </thead>
          <tbody>
            {lineItems && lineItems.map((item, i) => (
              <tr key={i} className="border-b">
                <td className="p-3">
                  <div className="font-medium">{item.description}</div>
                  {item.date && (
                    <div className="text-xs text-gray-500">
                      {format(new Date(item.date), 'dd.MM.yyyy', { locale: de })}
                    </div>
                  )}
                </td>
                <td className="text-right p-3">{item.quantity}</td>
                <td className="text-right p-3">{item.unit_price.toFixed(2)} €</td>
                <td className="text-right p-3 font-semibold">{item.total.toFixed(2)} €</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summen */}
      <div className="flex justify-end mb-8">
        <div className="w-80 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Zwischensumme:</span>
            <span className="font-semibold">{invoice.subtotal.toFixed(2)} €</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>MwSt. ({invoice.tax_rate}%):</span>
            <span className="font-semibold">{invoice.tax_amount.toFixed(2)} €</span>
          </div>
          <div 
            className="flex justify-between text-xl font-bold pt-3 border-t-2" 
            style={{ borderColor: primaryColor }}
          >
            <span>Gesamtbetrag:</span>
            <span style={{ color: primaryColor }}>{invoice.total_amount.toFixed(2)} €</span>
          </div>
        </div>
      </div>

      {/* Zahlungsbedingungen */}
      {template?.payment_terms && (
        <div className="mb-6 p-4 bg-gray-50 rounded">
          <p className="font-semibold mb-1">Zahlungsbedingungen:</p>
          <p className="text-sm">{template.payment_terms}</p>
        </div>
      )}

      {/* Bankdaten */}
      {template?.bank_iban && (
        <div className="mb-6 p-4 border rounded" style={{ borderColor: primaryColor }}>
          <p className="font-semibold mb-2">Bankverbindung:</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {template.bank_name && <p><span className="font-medium">Bank:</span> {template.bank_name}</p>}
            {template.bank_iban && <p><span className="font-medium">IBAN:</span> {template.bank_iban}</p>}
            {template.bank_bic && <p><span className="font-medium">BIC:</span> {template.bank_bic}</p>}
          </div>
        </div>
      )}

      {invoice.notes && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="font-semibold mb-1">Notizen:</p>
          <p className="text-sm">{invoice.notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="border-t pt-4 text-center text-xs" style={{ color: secondaryColor }}>
        {template?.footer_text && <p className="mb-2">{template.footer_text}</p>}
        {template?.company_tax_id && <p>Steuernummer: {template.company_tax_id}</p>}
      </div>
    </Card>
  );
}