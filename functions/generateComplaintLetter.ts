import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId, letterType = 'complaint' } = body;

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
    const allText = conversation.messages
      .map(m => m.content)
      .join('\n');

    // AI-Generierung des Beschwerdebriefs
    const letterPrompt = letterType === 'complaint'
      ? `Generiere einen formalen Beschwerde-/Mängelrüge-Brief für einen Mieter im deutsches Mietrecht basierend auf dieser Konversation:

${allText}

Anforderungen:
- Formales deutsches Anschreiben-Format
- Datum oben rechts
- Anrede mit "Sehr geehrte Damen und Herren" oder spezifische Namen falls vorhanden
- Konkrete Beschwerdegründe
- Fristsetzung (14 Tage)
- Verweis auf BGB-Paragraphen wo relevant
- Unterschrift-Zeile
- HTML-Format für Formatierung`
      : letterType === 'rent_deposit'
      ? `Generiere einen formalen Schreiben zur Forderung der Kaution-Rückzahlung basierend auf dieser Konversation:

${allText}

Anforderungen:
- Formales deutsches Anschreiben
- Konkrete Kautions-Details (Betrag)
- Frist für Rückzahlung (14 Tage ab Auszug)
- Bankverbindung für Überweisung
- BGB §511 Referenz
- HTML-Format`
      : `Generiere einen formalen Brief zum Kündigungs-Widerspruch basierend auf dieser Konversation:

${allText}

Anforderungen:
- Formales deutsches Anschreiben
- Rechtliche Gründe gegen die Kündigung
- Frist für Kündigung (3 Monate zum nächstmöglichen Termin)
- BGB §573 und §574 Referenzen
- HTML-Format`;

    const letterContent = await base44.integrations.Core.InvokeLLM({
      prompt: letterPrompt,
      response_json_schema: {
        type: 'object',
        properties: {
          letter_html: { type: 'string' },
          letter_text: { type: 'string' },
          important_notes: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      }
    });

    return Response.json({
      success: true,
      letterType,
      content: letterContent
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});