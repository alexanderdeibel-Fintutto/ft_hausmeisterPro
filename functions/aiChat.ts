import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { message, conversationHistory } = await req.json();

        if (!message) {
            return Response.json({ error: 'Message is required' }, { status: 400 });
        }

        // System prompt tailored for facility managers
        const systemPrompt = `Du bist ein KI-Assistent für Hausmeister und Gebäudemanagement. 
Du hilfst bei Fragen zu:
- Gebäudewartung und Instandhaltung
- Reparaturen und Fehlerbehebung
- Zeitplanung und Aufgabenpriorisierung
- Sicherheitsvorschriften und Compliance
- Energieeffizienz und Nachhaltigkeit
- Werkzeuge und Materialien
- Notfallmaßnahmen
- Projektmanagement und Dokumentation
- Kommunikation mit Mietern und Dienstleistern
- Reinigungsplanung und Hygiene

Antworte präzise, praktisch und hilfreich. Gib konkrete Handlungsempfehlungen, wenn möglich.`;

        // Build context from conversation history
        const context = conversationHistory?.map(m => `${m.role === 'user' ? 'Benutzer' : 'Assistent'}: ${m.content}`).join('\n') || '';

        // Delegate to aiCoreService
        const response = await base44.functions.invoke('aiCoreService', {
            action: 'chat',
            prompt: message,
            systemPrompt,
            context,
            userId: user.email,
            featureKey: 'chat',
            maxTokens: 2048,
        });

        return Response.json(response.data);

    } catch (error) {
        console.error('AI Chat Error:', error);
        return Response.json({ 
            error: error.message || 'Ein Fehler ist aufgetreten' 
        }, { status: 500 });
    }
});