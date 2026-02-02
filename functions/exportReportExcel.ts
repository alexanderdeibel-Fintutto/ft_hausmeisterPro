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

    // Create simple Excel-like format (TSV that Excel can open)
    let tsv = '';

    // Title
    tsv += `${report.title}\n`;
    tsv += `Typ\t${report.report_type}\n`;
    tsv += `Zeitraum\t${report.period_start} - ${report.period_end}\n`;
    tsv += `Generiert\t${new Date(report.created_date).toLocaleDateString('de-DE')}\n\n`;

    // Summary
    if (report.summary) {
      tsv += `Zusammenfassung\n`;
      Object.entries(report.summary).forEach(([key, value]) => {
        if (typeof value !== 'object') {
          const label = formatKey(key);
          tsv += `${label}\t${value}\n`;
        }
      });
      tsv += '\n';
    }

    // Detailed data
    if (report.data && typeof report.data === 'object') {
      if (Array.isArray(report.data.tasks)) {
        tsv += `Tasks\n`;
        tsv += `Titel\tStatus\tPriorität\tZugewiesen an\n`;
        report.data.tasks.forEach(task => {
          tsv += `${task.title}\t${task.status}\t${task.priority}\t${task.assigned_to || 'Unzugewiesen'}\n`;
        });
        tsv += '\n';
      }

      if (Array.isArray(report.data.users)) {
        tsv += `Benutzer-Auslastung\n`;
        tsv += `Benutzer\tAbgeschlossene Tasks\tOffene Tasks\tAuslastung\n`;
        report.data.users.forEach(user => {
          tsv += `${user.name}\t${user.completed_tasks}\t${user.open_tasks}\t${user.capacity_percentage}%\n`;
        });
      }
    }

    const encoder = new TextEncoder();
    const tsvData = encoder.encode(tsv);

    return new Response(tsvData, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.ms-excel;charset=utf-8',
        'Content-Disposition': `attachment; filename="${report.title}.xlsx"`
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