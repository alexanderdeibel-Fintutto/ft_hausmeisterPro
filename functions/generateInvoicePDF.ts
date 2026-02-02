import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { invoiceId } = await req.json();

        if (!invoiceId) {
            return Response.json({ error: 'Invoice ID required' }, { status: 400 });
        }

        // Rechnung laden
        const invoice = await base44.entities.Invoice.get(invoiceId);
        if (!invoice) {
            return Response.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Kunde laden
        const client = await base44.entities.Client.get(invoice.client_id);

        // Positionen laden
        const lineItems = await base44.entities.InvoiceLineItem.filter({ invoice_id: invoiceId });

        // Vorlage laden (falls vorhanden)
        let template = null;
        if (invoice.template_id) {
            template = await base44.entities.InvoiceTemplate.get(invoice.template_id);
        } else {
            // Standard-Vorlage suchen
            const templates = await base44.entities.InvoiceTemplate.filter({ is_default: true });
            template = templates[0];
        }

        // PDF erstellen
        const doc = new jsPDF();
        const primaryColor = template?.color_primary || '#3b82f6';
        const secondaryColor = template?.color_secondary || '#64748b';

        let yPos = 20;

        // Header
        if (template?.company_name) {
            doc.setFontSize(20);
            doc.setTextColor(primaryColor);
            doc.text(template.company_name, 20, yPos);
            yPos += 10;

            if (template.company_address) {
                doc.setFontSize(10);
                doc.setTextColor(secondaryColor);
                const addressLines = template.company_address.split('\n');
                addressLines.forEach(line => {
                    doc.text(line, 20, yPos);
                    yPos += 5;
                });
            }
        }

        // Rechnungsnummer und Datum
        doc.setFontSize(16);
        doc.setTextColor(primaryColor);
        doc.text('RECHNUNG', 150, 20);
        
        doc.setFontSize(10);
        doc.setTextColor('#000000');
        doc.text(`Nr. ${invoice.invoice_number}`, 150, 30);
        doc.text(`Datum: ${invoice.invoice_date}`, 150, 35);
        doc.text(`Fällig: ${invoice.due_date}`, 150, 40);

        yPos = Math.max(yPos, 50);

        // Kunde
        doc.setFontSize(11);
        doc.text('Rechnungsempfänger:', 20, yPos);
        yPos += 7;
        doc.setFontSize(10);
        doc.text(client.name, 20, yPos);
        yPos += 5;
        if (client.address) {
            const clientAddressLines = client.address.split('\n');
            clientAddressLines.forEach(line => {
                doc.text(line, 20, yPos);
                yPos += 5;
            });
        }

        yPos += 10;

        // Positionen Tabelle
        doc.setFontSize(10);
        doc.setFillColor(primaryColor);
        doc.rect(20, yPos, 170, 8, 'F');
        doc.setTextColor('#FFFFFF');
        doc.text('Beschreibung', 22, yPos + 5);
        doc.text('Menge', 120, yPos + 5);
        doc.text('Preis', 145, yPos + 5);
        doc.text('Gesamt', 170, yPos + 5);
        yPos += 10;

        doc.setTextColor('#000000');
        lineItems.forEach(item => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(item.description, 22, yPos);
            doc.text(item.quantity.toString(), 120, yPos);
            doc.text(`${item.unit_price.toFixed(2)} €`, 145, yPos);
            doc.text(`${item.total.toFixed(2)} €`, 170, yPos);
            yPos += 7;
        });

        yPos += 10;

        // Summen
        doc.text('Zwischensumme:', 120, yPos);
        doc.text(`${invoice.subtotal.toFixed(2)} €`, 170, yPos, { align: 'right' });
        yPos += 7;

        doc.text(`MwSt. (${invoice.tax_rate}%):`, 120, yPos);
        doc.text(`${invoice.tax_amount.toFixed(2)} €`, 170, yPos, { align: 'right' });
        yPos += 7;

        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Gesamtbetrag:', 120, yPos);
        doc.text(`${invoice.total_amount.toFixed(2)} €`, 170, yPos, { align: 'right' });

        yPos += 15;

        // Zahlungsbedingungen
        if (template?.payment_terms) {
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text('Zahlungsbedingungen:', 20, yPos);
            yPos += 5;
            doc.text(template.payment_terms, 20, yPos);
            yPos += 10;
        }

        // Bankdaten
        if (template?.bank_iban) {
            doc.text('Bankverbindung:', 20, yPos);
            yPos += 5;
            if (template.bank_name) doc.text(`Bank: ${template.bank_name}`, 20, yPos);
            yPos += 5;
            doc.text(`IBAN: ${template.bank_iban}`, 20, yPos);
            yPos += 5;
            if (template.bank_bic) doc.text(`BIC: ${template.bank_bic}`, 20, yPos);
        }

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=Rechnung_${invoice.invoice_number}.pdf`
            }
        });

    } catch (error) {
        console.error('PDF generation error:', error);
        return Response.json({ 
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
});