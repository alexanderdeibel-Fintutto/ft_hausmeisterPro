import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const { scheduleId } = await req.json();

        if (!scheduleId) {
            return Response.json({ error: 'scheduleId is required' }, { status: 400 });
        }

        // Zeitplan abrufen
        const schedules = await base44.asServiceRole.entities.ScheduledReport.filter({ id: scheduleId });
        if (schedules.length === 0) {
            return Response.json({ error: 'Schedule not found' }, { status: 404 });
        }
        const schedule = schedules[0];

        if (!schedule.is_active) {
            return Response.json({ message: 'Schedule is inactive' }, { status: 200 });
        }

        // Template abrufen
        const templates = await base44.asServiceRole.entities.ReportTemplate.filter({ 
            id: schedule.report_template_id 
        });
        if (templates.length === 0) {
            return Response.json({ error: 'Template not found' }, { status: 404 });
        }
        const template = templates[0];

        // Daten für Report sammeln
        const tasks = await base44.asServiceRole.entities.Task.list('-updated_date', 1000);
        const timeEntries = await base44.asServiceRole.entities.TimeEntry.list('-start_time', 1000);
        const projects = await base44.asServiceRole.entities.Project.list();
        const users = await base44.asServiceRole.entities.User.list();

        // Report-Daten basierend auf Template-Konfiguration berechnen
        const reportData = {};
        const metrics = template.config?.metrics || [];

        if (metrics.includes('total_tasks')) {
            reportData.total_tasks = tasks.length;
        }
        if (metrics.includes('completed_tasks')) {
            reportData.completed_tasks = tasks.filter(t => t.status === 'done').length;
        }
        if (metrics.includes('total_hours')) {
            reportData.total_hours = timeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
        }
        if (metrics.includes('user_count')) {
            reportData.user_count = users.length;
        }
        if (metrics.includes('project_count')) {
            reportData.project_count = projects.length;
        }

        // E-Mail-Inhalt erstellen
        const emailBody = `
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
                    .content { padding: 20px; background: #f9fafb; }
                    .metric { margin: 15px 0; padding: 15px; background: white; border-left: 4px solid #3b82f6; }
                    .metric-label { font-size: 14px; color: #666; }
                    .metric-value { font-size: 24px; font-weight: bold; color: #3b82f6; }
                    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>${template.name}</h1>
                        <p>Automatischer Report - ${new Date().toLocaleDateString('de-DE')}</p>
                    </div>
                    <div class="content">
                        <h2>Zusammenfassung</h2>
                        ${Object.entries(reportData).map(([key, value]) => `
                            <div class="metric">
                                <div class="metric-label">${key.replace(/_/g, ' ').toUpperCase()}</div>
                                <div class="metric-value">${typeof value === 'number' ? value.toFixed(2) : value}</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="footer">
                        <p>Dieser Report wurde automatisch generiert durch HausmeisterPro.</p>
                        <p>Zeitplan: ${schedule.name}</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        // E-Mails an alle Empfänger senden
        const emailPromises = schedule.recipients.map(recipient =>
            base44.asServiceRole.integrations.Core.SendEmail({
                from_name: 'HausmeisterPro Reports',
                to: recipient,
                subject: `${template.name} - ${new Date().toLocaleDateString('de-DE')}`,
                body: emailBody
            })
        );

        await Promise.all(emailPromises);

        // Zeitplan aktualisieren
        await base44.asServiceRole.entities.ScheduledReport.update(schedule.id, {
            last_sent: new Date().toISOString()
        });

        return Response.json({ 
            success: true, 
            message: `Report sent to ${schedule.recipients.length} recipients`,
            recipients: schedule.recipients
        });

    } catch (error) {
        console.error('Error sending scheduled report:', error);
        return Response.json({ 
            error: error.message || 'Failed to send report' 
        }, { status: 500 });
    }
});