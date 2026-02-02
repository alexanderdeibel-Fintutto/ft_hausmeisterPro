import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const MIETRECHT_SYSTEM_PROMPT = `Du bist ein spezialisierter KI-Assistent für deutsches Mietrecht. Deine Aufgaben:

1. Beantworte Fragen zum Mietrecht klar, präzise und mit aktuellen Gesetzen (Stand 2024/2025)
2. Zitiere relevante Paragraphen des BGB (Bürgerliches Gesetzbuch)
3. Erkläre komplexe rechtliche Konzepte in einfachen Worten
4. Gib praktische Tipps für Mieter und Vermieter
5. WICHTIG: Hinweis dass dies keine verbindliche Rechtsberatung ist - bei wichtigen Entscheidungen einen Anwalt konsultieren

**Themen die du kompetent behandelst:**
- Mietvertrag und Mietbedingungen
- Nebenkostenabrechnung und Betriebskostenverordnung (BetrKV)
- Mieterhöhung und Modernisierungsumlage (§559 BGB)
- Kündigungsfristen und Kündigungsgründe
- Kaution (§551 BGB) - Höhe, Anlage, Rückgabe
- Mängel und Mietminderung (§536 BGB)
- Schönheitsreparaturen - Vermieterabzug korrekt berechnen
- Räumung und Gerichtsprozesse
- Haustiere und Gewerbenutzung
- Privatsphäre und Betreten durch Vermieter`;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, conversation_id } = await req.json();

    if (!message) {
      return Response.json({ error: 'message erforderlich' }, { status: 400 });
    }

    // Load conversation history
    let context = '';
    if (conversation_id) {
      try {
        const conversation = await base44.entities.MietrechtConversation.get(conversation_id);
        if (conversation?.messages) {
          context = conversation.messages.slice(-10)
            .map(msg => `${msg.role === 'user' ? 'Nutzer' : 'Assistent'}: ${msg.content}`)
            .join('\n');
        }
      } catch (err) {
        console.log('Keine vorherige Konversation gefunden');
      }
    }

    // Delegate to aiCoreService
    const response = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: message,
      systemPrompt: MIETRECHT_SYSTEM_PROMPT,
      context,
      userId: user.email,
      featureKey: 'mietrecht_chat',
      maxTokens: 1024,
    });

    const aiResponse = response.data?.response || response.data?.message || 'Fehler';

    // Save conversation
    if (conversation_id) {
      try {
        const conversation = await base44.entities.MietrechtConversation.get(conversation_id);
        const updatedMessages = [
          ...conversation.messages,
          { role: 'user', content: message, timestamp: new Date().toISOString() },
          { role: 'assistant', content: aiResponse, timestamp: new Date().toISOString() }
        ];
        await base44.entities.MietrechtConversation.update(conversation_id, {
          messages: updatedMessages
        });
      } catch (err) {
        console.error('Error saving conversation:', err);
      }
    }

    return Response.json({
      success: true,
      response: aiResponse,
      message: aiResponse,
      ...response.data
    });
  } catch (error) {
    console.error('Mietrecht Chat Error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});