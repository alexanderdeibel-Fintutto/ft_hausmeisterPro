import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { reportId } = body;

    if (!reportId) {
      return Response.json({ error: 'Missing reportId' }, { status: 400 });
    }

    const report = await base44.entities.Report.get(reportId);

    if (!report) {
      return Response.json({ error: 'Report not found' }, { status: 404 });
    }

    let csv = '';

    // Header
    csv += `Bericht,${report.title}\n`;
    csv += `Typ,${report.report_type}\n`;
    csv += `Zeitraum,${report.period_start} - ${report.period_end}\n`;
    csv += `Generiert,${new Date(report.created_date).toLocaleDateString('de-DE')}\n\n`;

    // Summary
    if (report.summary) {
      csv += `Zusammenfassung\n`;
      Object.entries(report.summary).forEach(([key, value]) => {
        if (typeof value !== 'object') {
          const label = formatKey(key);
          csv += `${label},${value}\n`;
        }
      });
      csv += '\n';
    }

    // Detailed data
    if (report.data && typeof report.data === 'object') {
      csv += `Detaillierte Daten\n`;
      
      if (Array.isArray(report.data.tasks)) {
        csv += `\nTasks\n`;
        csv += `Titel,Status,Priorität,Zugewiesen an\n`;
        report.data.tasks.forEach(task => {
          csv += `"${task.title}","${task.status}","${task.priority}","${task.assigned_to || 'Unzugewiesen'}"\n`;
        });
      }

      if (Array.isArray(report.data.users)) {
        csv += `\nBenutzer-Auslastung\n`;
        csv += `Benutzer,Abgeschlossene Tasks,Offene Tasks,Auslastung\n`;
        report.data.users.forEach(user => {
          csv += `"${user.name}",${user.completed_tasks},${user.open_tasks},${user.capacity_percentage}%\n`;
        });
      }
    }

    const encoder = new TextEncoder();
    const csvData = encoder.encode(csv);

    return new Response(csvData, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv;charset=utf-8',
        'Content-Disposition': `attachment; filename="${report.title}.csv"`
      }
    });
  } catch (error) {
    console.error('Error exporting report:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function formatKey(key) {
  return key
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}