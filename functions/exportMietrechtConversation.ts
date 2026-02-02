import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { conversation_id } = await req.json();
    if (!conversation_id) {
      return Response.json({ error: 'conversation_id erforderlich' }, { status: 400 });
    }

    const conversation = await base44.entities.MietrechtConversation.get(conversation_id);
    
    if (conversation.user_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Title
    doc.setFontSize(16);
    doc.setFont('Helvetica', 'bold');
    doc.text(conversation.title, 20, yPosition);
    yPosition += 10;

    // Meta Info
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(100);
    doc.text(`Datum: ${new Date(conversation.created_date).toLocaleDateString('de-DE')}`, 20, yPosition);
    yPosition += 5;
    
    if (conversation.tags && conversation.tags.length > 0) {
      doc.text(`Tags: ${conversation.tags.join(', ')}`, 20, yPosition);
      yPosition += 5;
    }
    
    yPosition += 5;
    doc.setDrawColor(200);
    doc.line(20, yPosition, pageWidth - 20, yPosition);
    yPosition += 10;

    // Messages
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(0);

    for (const message of conversation.messages) {
      const isUser = message.role === 'user';
      const prefix = isUser ? '👤 Sie: ' : '🤖 Assistent: ';
      
      doc.setFont('Helvetica', isUser ? 'bold' : 'normal');
      
      // Split text for line wrapping
      const maxWidth = pageWidth - 40;
      const lines = doc.splitTextToSize(prefix + message.content, maxWidth);
      
      // Check if we need a new page
      if (yPosition + lines.length * 5 > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }

      doc.text(lines, 20, yPosition);
      yPosition += lines.length * 5 + 5;
    }

    // Footer
    yPosition = pageHeight - 15;
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('Mietrecht-Assistent | Keine verbindliche Rechtsberatung', 20, yPosition);

    const pdfBytes = doc.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=mietrecht_${conversation_id}.pdf`
      }
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});