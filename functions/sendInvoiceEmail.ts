import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { invoiceId, to, subject, message } = await req.json();

        if (!invoiceId || !to || !subject) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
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

        // Vorlage laden
        let template = null;
        if (invoice.template_id) {
            template = await base44.entities.InvoiceTemplate.get(invoice.template_id);
        } else {
            const templates = await base44.entities.InvoiceTemplate.filter({ is_default: true });
            template = templates[0];
        }

        // PDF generieren
        const doc = new jsPDF();
        const primaryColor = template?.color_primary || '#3b82f6';
        const secondaryColor = template?.color_secondary || '#64748b';

        let yPos = 20;

        // Header mit Logo
        if (template?.logo_url) {
            try {
                // Note: Logo-Einbettung in jsPDF erfordert zusätzliche Schritte
                // Für eine vollständige Implementierung würde man das Bild laden und einbetten
            } catch (e) {
                console.log('Logo loading skipped:', e);
            }
        }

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

        // Rechnungsinformationen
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

        // Tabelle Header
        doc.setFontSize(10);
        doc.setFillColor(primaryColor);
        doc.rect(20, yPos, 170, 8, 'F');
        doc.setTextColor('#FFFFFF');
        doc.text('Beschreibung', 22, yPos + 5);
        doc.text('Menge', 120, yPos + 5);
        doc.text('Preis', 145, yPos + 5);
        doc.text('Gesamt', 170, yPos + 5);
        yPos += 10;

        // Positionen
        doc.setTextColor('#000000');
        lineItems.forEach(item => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(item.description.substring(0, 50), 22, yPos);
            doc.text(item.quantity.toString(), 120, yPos);
            doc.text(`${item.unit_price.toFixed(2)} €`, 145, yPos);
            doc.text(`${item.total.toFixed(2)} €`, 170, yPos);
            yPos += 7;
        });

        yPos += 10;

        // Summen
        doc.text('Zwischensumme:', 120, yPos);
        doc.text(`${invoice.subtotal.toFixed(2)} €`, 185, yPos, { align: 'right' });
        yPos += 7;

        doc.text(`MwSt. (${invoice.tax_rate}%):`, 120, yPos);
        doc.text(`${invoice.tax_amount.toFixed(2)} €`, 185, yPos, { align: 'right' });
        yPos += 7;

        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Gesamtbetrag:', 120, yPos);
        doc.text(`${invoice.total_amount.toFixed(2)} €`, 185, yPos, { align: 'right' });

        yPos += 15;

        // Zahlungsbedingungen
        if (template?.payment_terms) {
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text('Zahlungsbedingungen:', 20, yPos);
            yPos += 5;
            const terms = doc.splitTextToSize(template.payment_terms, 170);
            doc.text(terms, 20, yPos);
            yPos += terms.length * 5 + 5;
        }

        // Bankdaten
        if (template?.bank_iban) {
            doc.text('Bankverbindung:', 20, yPos);
            yPos += 5;
            if (template.bank_name) {
                doc.text(`Bank: ${template.bank_name}`, 20, yPos);
                yPos += 5;
            }
            doc.text(`IBAN: ${template.bank_iban}`, 20, yPos);
            yPos += 5;
            if (template.bank_bic) {
                doc.text(`BIC: ${template.bank_bic}`, 20, yPos);
            }
        }

        // PDF als Base64
        const pdfBase64 = doc.output('datauristring').split(',')[1];

        // Zahlungslink generieren
        let paymentUrl = '';
        if (invoice.status !== 'paid') {
            let token = invoice.payment_link_token;
            
            if (!token) {
                token = Array.from(crypto.getRandomValues(new Uint8Array(16)))
                    .map(b => b.toString(16).padStart(2, '0'))
                    .join('');

                const expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + 30);

                await base44.asServiceRole.entities.Invoice.update(invoice.id, {
                    payment_link_token: token,
                    payment_link_expires_at: expiresAt.toISOString()
                });
            }

            const appUrl = req.headers.get('origin') || 'https://your-app.base44.app';
            paymentUrl = `${appUrl}/pay-invoice?token=${token}`;
        }

        // E-Mail-Text mit Zahlungslink
        const emailBody = `${message}

${paymentUrl ? `\n\n🔗 JETZT ONLINE BEZAHLEN:\n${paymentUrl}\n\nSie können bequem per Kreditkarte, SEPA-Lastschrift oder Überweisung bezahlen.\n` : ''}

📄 BANKVERBINDUNG:
${template?.bank_name ? `Bank: ${template.bank_name}\n` : ''}${template?.bank_iban ? `IBAN: ${template.bank_iban}\n` : ''}${template?.bank_bic ? `BIC: ${template.bank_bic}\n` : ''}
Verwendungszweck: Rechnung ${invoice.invoice_number}
Betrag: ${invoice.total_amount.toFixed(2)} EUR

---
Diese E-Mail wurde automatisch generiert.`;

        await base44.integrations.Core.SendEmail({
            to,
            subject,
            body: emailBody,
            from_name: template?.company_name || 'Rechnungsstellung'
        });

        return Response.json({ 
            success: true,
            message: 'Invoice email sent successfully'
        });

    } catch (error) {
        console.error('Send invoice email error:', error);
        return Response.json({ 
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
});