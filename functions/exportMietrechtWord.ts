import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { conversation_id } = await req.json();

    if (!conversation_id) {
      return Response.json({ error: 'conversation_id required' }, { status: 400 });
    }

    const conversation = await base44.entities.MietrechtConversation.get(conversation_id);

    if (!conversation || conversation.user_id !== user.id) {
      return Response.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    // Create Word XML (DOCX is ZIP with XML files, we create simple WordML)
    let docContent = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r>
        <w:t xml:space="preserve"><![CDATA[${escapeXml(conversation.title)}]]></w:t>
      </w:r>
      <w:pPr>
        <w:pStyle w:val="Heading1"/>
      </w:pPr>
    </w:p>
    <w:p>
      <w:r>
        <w:t xml:space="preserve">Erstellt: ${new Date(conversation.created_date).toLocaleDateString('de-DE')}</w:t>
      </w:r>
    </w:p>
    <w:p/>
`;

    conversation.messages?.forEach((msg, idx) => {
      if (idx % 2 === 0) {
        // User question
        const nextMsg = conversation.messages[idx + 1];
        
        docContent += `
    <w:p>
      <w:r>
        <w:b/>
        <w:t xml:space="preserve">Frage:</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:t xml:space="preserve"><![CDATA[${escapeXml(msg.content)}]]></w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:b/>
        <w:t xml:space="preserve">Antwort:</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:t xml:space="preserve"><![CDATA[${escapeXml(nextMsg?.content || '')}]]></w:t>
      </w:r>
    </w:p>
    <w:p/>
`;
      }
    });

    docContent += `
  </w:body>
</w:document>`;

    const encoder = new TextEncoder();
    const docData = encoder.encode(docContent);

    return new Response(docData, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="mietrecht_${conversation_id}.docx"`
      }
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function escapeXml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .substring(0, 500);
}