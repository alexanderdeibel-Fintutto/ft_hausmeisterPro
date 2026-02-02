import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all scheduled reports
    const scheduledReports = await base44.asServiceRole.entities.Report.filter({
      is_scheduled: true
    });

    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday
    const dayOfMonth = today.getDate();

    const reportsToSend = [];

    for (const report of scheduledReports) {
      let shouldSend = false;

      if (report.scheduled_frequency === 'weekly') {
        // Send on Monday (day 1)
        shouldSend = dayOfWeek === 1;
      } else if (report.scheduled_frequency === 'monthly') {
        // Send on first day of month
        shouldSend = dayOfMonth === 1;
      }

      if (shouldSend && report.recipient_emails && report.recipient_emails.length > 0) {
        reportsToSend.push(report);
      }
    }

    // Send emails
    for (const report of reportsToSend) {
      for (const email of report.recipient_emails) {
        await base44.integrations.Core.SendEmail({
          to: email,
          subject: `Geplanter Bericht: ${report.title}`,
          body: generateEmailBody(report)
        });
      }

      // Update last sent date
      await base44.asServiceRole.entities.Report.update(report.id, {
        last_sent: new Date().toISOString()
      });
    }

    return Response.json({
      success: true,
      sent_count: reportsToSend.length
    });
  } catch (error) {
    console.error('Error sending scheduled reports:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function generateEmailBody(report) {
  let body = `Guten Tag,\n\n`;
  body += `anbei finden Sie Ihren geplanten Bericht: ${report.title}\n\n`;
  body += `Zeitraum: ${report.period_start} bis ${report.period_end}\n`;
  body += `Berichttyp: ${report.report_type}\n\n`;

  if (report.summary) {
    body += `Zusammenfassung:\n`;
    Object.entries(report.summary).forEach(([key, value]) => {
      if (typeof value !== 'object') {
        body += `- ${key}: ${value}\n`;
      }
    });
  }

  body += `\nMit freundlichen Grüßen,\nIhr Team`;
  return body;
}