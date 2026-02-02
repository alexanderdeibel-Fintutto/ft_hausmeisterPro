import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId, format = 'excel' } = body;

    // Lade Konversation
    const convs = await base44.entities.MietrechtConversation.filter(
      { id: conversationId, user_id: user.id },
      undefined,
      1
    );

    if (!convs || convs.length === 0) {
      return Response.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const conversation = convs[0];

    if (format === 'excel') {
      // Einfache Excel-Daten (Base64)
      const excelData = generateExcelData(conversation);
      
      return new Response(excelData, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${conversation.title}.xlsx"`
        }
      });
    } else if (format === 'word') {
      // Word-Daten
      const wordData = generateWordData(conversation);
      
      return new Response(wordData, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="${conversation.title}.docx"`
        }
      });
    } else {
      return Response.json({ error: 'Unsupported format' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function generateExcelData(conversation) {
  // Vereinfachte Excel-Generierung (CSV-basiert)
  const headers = ['Datum', 'Rolle', 'Nachricht'];
  const rows = conversation.messages.map(m => [
    m.timestamp ? new Date(m.timestamp).toLocaleString('de-DE') : '',
    m.role === 'user' ? 'Nutzer' : 'Assistent',
    m.content
  ]);

  const csvContent = [
    headers.join('\t'),
    ...rows.map(row => row.map(cell => `"${cell}"`).join('\t'))
  ].join('\n');

  return new TextEncoder().encode(csvContent);
}

function generateWordData(conversation) {
  // Vereinfachte Word-Generierung (XML-basiert)
  const title = conversation.title || 'Konversation';
  const timestamp = new Date().toLocaleString('de-DE');
  
  const wordContent = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
        <w:t>${title}</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:i/></w:rPr>
        <w:t>Exportiert: ${timestamp}</w:t>
      </w:r>
    </w:p>
    <w:p/>
    ${conversation.messages.map(m => `
    <w:p>
      <w:r>
        <w:rPr><w:b/></w:rPr>
        <w:t>${m.role === 'user' ? 'Nutzer' : 'Assistent'}:</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:t>${escapeXml(m.content)}</w:t>
      </w:r>
    </w:p>
    <w:p/>
    `).join('')}
  </w:body>
</w:document>`;

  return new TextEncoder().encode(wordContent);
}

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}