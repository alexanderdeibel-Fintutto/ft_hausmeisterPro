import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const CATEGORIES = {
  'Kaution': ['kaution', 'kaution', 'sicherheit', 'depot', 'hinterlage'],
  'Nebenkostenabrechnung': ['nebenkosten', 'nebenkosten', 'betriebskosten', 'heizkosten', 'stromkosten'],
  'Kündigung': ['kündigung', 'kündigen', 'mietvertrag', 'beendigung', 'auflösung'],
  'Mietminderung': ['mietminderung', 'minderung', 'mängel', 'mangelhaft'],
  'Schönheitsreparaturen': ['schönheitsreparaturen', 'renovierung', 'anstrich', 'tapeten'],
  'Modernisierung': ['modernisierung', 'umbau', 'sanierung', 'renovierung'],
  'Hausordnung': ['hausordnung', 'hausregeln', 'störung', 'ruhezeit'],
  'Makler': ['makler', 'maklergebühren', 'vermittlung', 'courtage'],
  'Betriebskosten': ['betriebskosten', 'heizung', 'wartung', 'reparatur']
};

function detectCategory(text) {
  const lowerText = text.toLowerCase();
  
  for (const [category, keywords] of Object.entries(CATEGORIES)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        return category;
      }
    }
  }
  
  return 'Sonstiges';
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, conversation_id } = await req.json();

    if (!message) {
      return Response.json({ error: 'Message required' }, { status: 400 });
    }

    const category = detectCategory(message);

    // Falls conversation_id vorhanden, aktualisieren
    if (conversation_id) {
      const conversation = await base44.entities.MietrechtConversation.get(conversation_id);
      if (!conversation.topic) {
        await base44.entities.MietrechtConversation.update(conversation_id, { topic: category });
      }
    }

    return Response.json({ category });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});