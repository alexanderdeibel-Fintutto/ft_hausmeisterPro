import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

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
      return Response.json(
        { error: 'Missing report ID' },
        { status: 400 }
      );
    }

    // Get report
    const report = await base44.asServiceRole.entities.Report.get(reportId);

    if (!report) {
      return Response.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Generate PDF
    const doc = new jsPDF();
    let yPosition = 20;

    // Title
    doc.setFontSize(20);
    doc.text(report.title, 20, yPosition);
    yPosition += 15;

    // Period
    doc.setFontSize(11);
    doc.text(`Zeitraum: ${report.period_start} bis ${report.period_end}`, 20, yPosition);
    yPosition += 10;

    doc.text(`Generiert am: ${new Date().toLocaleDateString('de-DE')}`, 20, yPosition);
    yPosition += 15;

    // Summary section
    doc.setFontSize(14);
    doc.text('Zusammenfassung', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    if (report.summary) {
      Object.entries(report.summary).forEach(([key, value]) => {
        if (typeof value === 'object' && value !== null) {
          doc.text(`${formatKey(key)}:`, 20, yPosition);
          yPosition += 7;
          Object.entries(value).forEach(([subKey, subValue]) => {
            doc.text(`  ${formatKey(subKey)}: ${subValue}`, 25, yPosition);
            yPosition += 6;
            if (yPosition > 270) {
              doc.addPage();
              yPosition = 20;
            }
          });
        } else {
          doc.text(`${formatKey(key)}: ${value}`, 20, yPosition);
          yPosition += 7;
        }

        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
      });
    }

    yPosition += 10;

    // Detailed data section
    if (report.report_type === 'task_summary' && report.data.tasks) {
      doc.setFontSize(14);
      doc.text('Abgeschlossene Aufgaben', 20, yPosition);
      yPosition += 10;

      doc.setFontSize(9);
      const tableData = report.data.tasks.slice(0, 20).map(task => [
        task.title.substring(0, 30),
        task.priority,
        task.task_type,
        task.completed_at.split('T')[0]
      ]);

      if (tableData.length > 0) {
        doc.autoTable({
          head: [['Aufgabe', 'Priorität', 'Typ', 'Abgeschlossen']],
          body: tableData,
          startY: yPosition,
          margin: 20,
          headStyles: { fillColor: [41, 128, 185] }
        });
      }
    }

    if (report.report_type === 'user_capacity' && report.data) {
      doc.addPage();
      doc.setFontSize(14);
      doc.text('Benutzerauslastung', 20, 20);

      const tableData = Object.entries(report.data)
        .slice(0, 15)
        .map(([userId, data]) => [
          data.user_name,
          data.assigned_tasks.toString(),
          data.completed_tasks.toString(),
          `${data.completion_rate}%`,
          data.total_hours_spent
        ]);

      if (tableData.length > 0) {
        doc.autoTable({
          head: [['Benutzer', 'Zugeordnet', 'Abgeschlossen', 'Quote', 'Stunden']],
          body: tableData,
          startY: 35,
          margin: 20,
          headStyles: { fillColor: [41, 128, 185] }
        });
      }
    }

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(
        `Seite ${i} von ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    // Get PDF as bytes
    const pdfBytes = doc.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="report_${reportId}.pdf"`
      }
    });
  } catch (error) {
    console.error('Error exporting PDF:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function formatKey(key) {
  return key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}