import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId } = body;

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
    
    // Extrahiere alle Texte
    const allText = conversation.messages
      .map(m => m.content)
      .join('\n');

    // AI-Analyse für Rechtsverletzungen
    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt: `Du bist ein Experte für deutsches Mietrecht. Analysiere diese Mietrecht-Konversation auf potenzielle Rechtsverletzungen und Risiken. 

KONVERSATION:
${allText}

Antworte in JSON-Format:
{
  "risk_level": "low|medium|high|critical",
  "overall_assessment": "Kurze Zusammenfassung des Risikos",
  "identified_risks": [
    {
      "title": "Risiko-Titel",
      "description": "Beschreibung",
      "severity": "low|medium|high|critical",
      "legal_basis": "Bezug zu BGB oder Mietrecht",
      "recommendation": "Was sollte der Nutzer tun?"
    }
  ],
  "favorable_points": ["Punkt wo Mieter/Nutzer im Recht ist"],
  "next_steps": ["Empfohlen Maßnahme 1", "Empfohlen Maßnahme 2"],
  "should_consult_lawyer": true
}`,
      response_json_schema: {
        type: 'object',
        properties: {
          risk_level: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
          overall_assessment: { type: 'string' },
          identified_risks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                severity: { type: 'string' },
                legal_basis: { type: 'string' },
                recommendation: { type: 'string' }
              }
            }
          },
          favorable_points: { type: 'array', items: { type: 'string' } },
          next_steps: { type: 'array', items: { type: 'string' } },
          should_consult_lawyer: { type: 'boolean' }
        }
      }
    });

    return Response.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});