import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { text } = await req.json();

    if (!text || text.trim().length < 10) {
      return Response.json({ 
        suggestions: [],
        improved_text: text 
      });
    }

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Du bist ein Deutsch-Lehrer und Experte für juristische Kommunikation. 
      
Analysiere diese Frage zum Thema Mietrecht und gib konkrete Verbesserungsvorschläge:

"${text}"

Antworte nur mit JSON (keine anderen Kommentare):
{
  "suggestions": [
    {
      "type": "grammar|clarity|tone|completeness",
      "original": "das problematische Wort/die Phrase",
      "suggestion": "bessere Alternative",
      "reason": "kurze Begründung (max 15 Wörter)"
    }
  ],
  "improved_text": "die komplette verbesserte Version der Frage (max 300 Zeichen)",
  "clarity_score": 0-100
}`,
      response_json_schema: {
        type: 'object',
        properties: {
          suggestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                original: { type: 'string' },
                suggestion: { type: 'string' },
                reason: { type: 'string' }
              }
            }
          },
          improved_text: { type: 'string' },
          clarity_score: { type: 'number' }
        }
      }
    });

    return Response.json({
      suggestions: response.suggestions || [],
      improved_text: response.improved_text || text,
      clarity_score: response.clarity_score || 50
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ 
      suggestions: [],
      improved_text: '',
      error: error.message 
    }, { status: 500 });
  }
});