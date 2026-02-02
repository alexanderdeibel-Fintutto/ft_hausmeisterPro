import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const payload = await req.json();

        const { event, data, old_data } = payload;

        // Nur bei Update-Events und Statusänderung zu 'paid'
        if (event.type !== 'update' || !data || !old_data) {
            return Response.json({ skipped: true, reason: 'Not an update event' });
        }

        // Prüfen ob Status auf 'paid' geändert wurde
        if (data.status === 'paid' && old_data.status !== 'paid') {
            // Rechnung automatisch archivieren
            await base44.asServiceRole.entities.Invoice.update(event.entity_id, {
                is_archived: true
            });

            // Optional: Benachrichtigung erstellen
            try {
                await base44.asServiceRole.entities.Notification.create({
                    user_email: data.created_by,
                    type: 'project_update',
                    title: 'Rechnung archiviert',
                    message: `Rechnung ${data.invoice_number} wurde automatisch archiviert.`,
                    related_entity_type: 'Invoice',
                    related_entity_id: event.entity_id
                });
            } catch (notifError) {
                console.log('Notification creation failed:', notifError);
            }

            return Response.json({ 
                success: true, 
                message: 'Invoice archived',
                invoice_number: data.invoice_number
            });
        }

        return Response.json({ skipped: true, reason: 'Status not changed to paid' });

    } catch (error) {
        console.error('Auto-archive invoice error:', error);
        return Response.json({ 
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
});