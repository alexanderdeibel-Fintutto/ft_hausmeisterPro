import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import jsPDF from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { caseId, lawyerEmail } = await req.json();

    // Fetch case data
    const caseData = await base44.entities.CaseStatus.filter(
      { id: caseId, user_id: user.id }
    );

    if (!caseData || caseData.length === 0) {
      return Response.json({ error: 'Fall nicht gefunden' }, { status: 404 });
    }

    const caseItem = caseData[0];

    // Create PDF
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Fall-Zusammenfassung für Anwalt', 20, 20);

    doc.setFontSize(12);
    doc.text(`Fall: ${caseItem.title}`, 20, 40);
    doc.text(`Status: ${caseItem.status}`, 20, 50);
    doc.text(`Priorität: ${caseItem.priority}`, 20, 60);
    doc.text(`Beschreibung:`, 20, 75);
    
    const splitText = doc.splitTextToSize(caseItem.description, 170);
    doc.setFontSize(10);
    doc.text(splitText, 20, 85);

    doc.setFontSize(10);
    doc.text(`Nächste Aktion: ${caseItem.next_action || 'Keine'}`, 20, 140);
    doc.text(`Fortschritt: ${caseItem.progress_percentage}%`, 20, 150);

    const pdfBytes = doc.output('arraybuffer');

    // Send email with PDF
    await base44.integrations.Core.SendEmail({
      to: lawyerEmail,
      subject: `Fall-Export: ${caseItem.title}`,
      body: `Anbei finden Sie die komplette Fall-Zusammenfassung von ${user.full_name}.\n\nFall: ${caseItem.title}\nStatus: ${caseItem.status}\n\nMit freundlichen Grüßen`
    });

    return Response.json({
      success: true,
      message: 'Fall exportiert und an Anwalt gesendet'
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});