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

    const messagesText = conversation.messages?.map((m, i) => 
      `${i}. [${m.role.toUpperCase()}]: ${m.content}`
    ).join('\n') || '';

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Fasse diese Mietrecht-Konversation kurz und prägnant zusammen:

Titel: ${conversation.title}
Thema: ${conversation.topic || 'Nicht angegeben'}

Konversation:
${messagesText}

Erstelle eine strukturierte Zusammenfassung in JSON:
{
  "executive_summary": "1-2 Sätze Zusammenfassung",
  "key_points": ["Punkt 1", "Punkt 2", "Punkt 3"],
  "action_items": ["Aktion 1", "Aktion 2"],
  "legal_risks": ["Risiko 1", "Risiko 2"],
  "next_steps": "Was sollte der Benutzer als nächstes tun?"
}`,
      response_json_schema: {
        type: 'object',
        properties: {
          executive_summary: { type: 'string' },
          key_points: { type: 'array', items: { type: 'string' } },
          action_items: { type: 'array', items: { type: 'string' } },
          legal_risks: { type: 'array', items: { type: 'string' } },
          next_steps: { type: 'string' }
        }
      }
    });

    return Response.json({
      success: true,
      summary: response
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});