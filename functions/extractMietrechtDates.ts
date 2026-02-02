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

    // Extract important dates from conversation
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Analysiere diese Mietrecht-Konversation und extrahiere wichtige Termine und Fristen:

Konversations-Titel: ${conversation.title}

Nachrichten:
${conversation.messages?.map((m, i) => `${i}. [${m.role}]: ${m.content}`).join('\n') || ''}

Antworte mit JSON (keine anderen Kommentare):
{
  "events": [
    {
      "title": "Beschreibung des Termins",
      "type": "kuendigung|zahlung|kautionrueckgabe|mahnung|besichtigung|anderes",
      "date": "YYYY-MM-DD",
      "description": "Detaillierte Beschreibung für Kalender",
      "days_before_reminder": 7
    }
  ]
}`,
      response_json_schema: {
        type: 'object',
        properties: {
          events: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                type: { type: 'string' },
                date: { type: 'string' },
                description: { type: 'string' },
                days_before_reminder: { type: 'number' }
              }
            }
          }
        }
      }
    });

    return Response.json({
      success: true,
      events: response.events || []
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});