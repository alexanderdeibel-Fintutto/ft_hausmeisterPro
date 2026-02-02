import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Alle Rechnungen abrufen
        const allInvoices = await base44.asServiceRole.entities.Invoice.list('-created_date');
        
        // Filtere überfällige Rechnungen
        const overdueInvoices = allInvoices.filter(invoice => {
            if (invoice.status === 'paid' || invoice.status === 'cancelled') {
                return false;
            }
            const dueDate = new Date(invoice.due_date);
            dueDate.setHours(0, 0, 0, 0);
            return dueDate < today;
        });

        console.log(`Found ${overdueInvoices.length} overdue invoices`);

        let createdReminders = 0;
        let errors = [];

        for (const invoice of overdueInvoices) {
            try {
                // Prüfe ob bereits eine Mahnung für diese Rechnung existiert
                const existingReminders = await base44.asServiceRole.entities.PaymentReminder.filter({
                    invoice_id: invoice.id
                });

                // Bestimme die nächste Mahnstufe
                const reminderLevels = existingReminders.map(r => r.reminder_level).sort();
                const nextLevel = reminderLevels.length > 0 ? Math.min(reminderLevels[reminderLevels.length - 1] + 1, 3) : 1;

                // Prüfe ob bereits eine Mahnung für diese Stufe existiert
                const existingAtLevel = existingReminders.some(r => r.reminder_level === nextLevel);
                if (existingAtLevel) {
                    continue;
                }

                // Kunde abrufen
                const client = await base44.asServiceRole.entities.Client.get(invoice.client_id);
                if (!client) {
                    errors.push(`Client not found for invoice ${invoice.invoice_number}`);
                    continue;
                }

                // Berechne Tage überfällig
                const dueDate = new Date(invoice.due_date);
                const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));

                // Template für Mahnung
                const reminderTemplates = {
                    1: {
                        subject: `Zahlungserinnerung: Rechnung ${invoice.invoice_number}`,
                        message: `Sehr geehrte Damen und Herren,

wir möchten Sie höflich auf die folgende offene Rechnung hinweisen:

Rechnungsnummer: ${invoice.invoice_number}
Betrag: ${invoice.total_amount?.toFixed(2)} €
Fälligkeitsdatum: ${invoice.due_date}
Tage überfällig: ${daysOverdue}

Bitte überweisen Sie den ausstehenden Betrag schnellstmöglich auf unser Konto.

Mit freundlichen Grüßen`
                    },
                    2: {
                        subject: `Zahlungserinnerung (2. Mahnung): Rechnung ${invoice.invoice_number}`,
                        message: `Sehr geehrte Damen und Herren,

trotz unserer vorherigen Zahlungserinnerung ist die folgende Rechnung immer noch unbezahlt:

Rechnungsnummer: ${invoice.invoice_number}
Betrag: ${invoice.total_amount?.toFixed(2)} €
Fälligkeitsdatum: ${invoice.due_date}
Tage überfällig: ${daysOverdue}

Wir bitten Sie dringend, den ausstehenden Betrag sofort zu begleichen. Sollte die Zahlung bereits erfolgt sein, können Sie dieses Schreiben bitte ignorieren.

Mit freundlichen Grüßen`
                    },
                    3: {
                        subject: `Letzte Mahnung: Rechnung ${invoice.invoice_number}`,
                        message: `Sehr geehrte Damen und Herren,

dies ist unsere letzte Zahlungserinnerung für die folgende unbezahlte Rechnung:

Rechnungsnummer: ${invoice.invoice_number}
Betrag: ${invoice.total_amount?.toFixed(2)} €
Fälligkeitsdatum: ${invoice.due_date}
Tage überfällig: ${daysOverdue}

Wir erwarten die baldige Zahlung des ausstehenden Betrages. Sollte die Zahlung nicht innerhalb der nächsten 7 Tage erfolgen, werden wir rechtliche Schritte einleiten.

Mit freundlichen Grüßen`
                    }
                };

                const template = reminderTemplates[nextLevel];

                // Mahnung erstellen
                const reminder = await base44.asServiceRole.entities.PaymentReminder.create({
                    invoice_id: invoice.id,
                    client_id: invoice.client_id,
                    reminder_level: nextLevel,
                    sent_date: today.toISOString().split('T')[0],
                    subject: template.subject,
                    message: template.message,
                    recipient_email: client.email,
                    days_overdue: daysOverdue,
                    status: 'pending'
                });

                // Versuche E-Mail zu versenden
                try {
                    await base44.asServiceRole.integrations.Core.SendEmail({
                        to: client.email,
                        subject: template.subject,
                        body: template.message
                    });

                    // Status auf 'sent' aktualisieren
                    await base44.asServiceRole.entities.PaymentReminder.update(reminder.id, {
                        status: 'sent'
                    });

                    createdReminders++;
                } catch (emailError) {
                    // Status auf 'failed' aktualisieren und Fehler speichern
                    await base44.asServiceRole.entities.PaymentReminder.update(reminder.id, {
                        status: 'failed',
                        error_message: emailError.message
                    });
                    errors.push(`Failed to send email for invoice ${invoice.invoice_number}: ${emailError.message}`);
                }

            } catch (invoiceError) {
                errors.push(`Error processing invoice ${invoice.invoice_number}: ${invoiceError.message}`);
            }
        }

        console.log(`Created ${createdReminders} payment reminders`);

        return Response.json({
            success: true,
            totalOverdue: overdueInvoices.length,
            createdReminders,
            errors
        });

    } catch (error) {
        console.error('Check overdue invoices error:', error);
        return Response.json({ 
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
});