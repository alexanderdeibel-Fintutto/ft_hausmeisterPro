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

    // Create CSV content
    let csv = 'Frage,Antwort,Zeitstempel\n';

    conversation.messages?.forEach((msg, idx) => {
      if (idx % 2 === 0) {
        // User question
        const nextMsg = conversation.messages[idx + 1];
        const question = escapeCsvField(msg.content);
        const answer = nextMsg ? escapeCsvField(nextMsg.content) : '';
        const timestamp = msg.timestamp;

        csv += `"${question}","${answer}","${timestamp}"\n`;
      }
    });

    // Return as file download
    const encoder = new TextEncoder();
    const csvData = encoder.encode(csv);

    return new Response(csvData, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="mietrecht_${conversation_id}.csv"`
      }
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function escapeCsvField(field) {
  if (!field) return '';
  return field.replace(/"/g, '""').replace(/\n/g, ' ');
}