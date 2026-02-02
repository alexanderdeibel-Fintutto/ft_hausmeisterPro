import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { question, caseContext } = await req.json();

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Du bist ein KI-Anwalt für Mietrecht. Der Nutzer hat einen Fall:
      
Falltyp: ${caseContext?.case_type || 'unbekannt'}
Beschreibung: ${caseContext?.description || 'keine'}
Status: ${caseContext?.status || 'neu'}

Frage des Nutzers: "${question}"

Gib eine präzise, hilfreiche und rechtliche Antwort auf Deutsch. Sei kurz und verständlich.`,
      add_context_from_internet: true
    });

    return Response.json({
      answer: response
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});