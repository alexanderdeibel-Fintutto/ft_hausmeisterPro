import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { conversation_id, limit = 5 } = await req.json();

    if (!conversation_id) {
      return Response.json({ error: 'conversation_id required' }, { status: 400 });
    }

    // Get the current conversation
    const currentConv = await base44.entities.MietrechtConversation.get(conversation_id);

    if (!currentConv || currentConv.user_id !== user.id) {
      return Response.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    // Get all other conversations
    const allConversations = await base44.entities.MietrechtConversation.filter({
      user_id: user.id,
      is_archived: false
    }, '-created_date', 100);

    // Calculate similarity scores (simple keyword matching)
    const currentKeywords = extractKeywords(currentConv);
    
    const similarities = allConversations
      .filter(c => c.id !== conversation_id)
      .map(conv => {
        const convKeywords = extractKeywords(conv);
        const score = calculateSimilarity(currentKeywords, convKeywords);
        return { conversation: conv, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.conversation);

    return Response.json({
      similar_conversations: similarities.map(c => ({
        id: c.id,
        title: c.title,
        topic: c.topic,
        created_date: c.created_date,
        message_count: c.messages?.length || 0
      }))
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function extractKeywords(conversation) {
  const text = (conversation.title + ' ' + conversation.topic + ' ' + 
    (conversation.messages || []).map(m => m.content).join(' ')).toLowerCase();
  
  const stopwords = new Set(['der', 'die', 'das', 'ein', 'eine', 'und', 'oder', 'zu', 'ist', 'ich', 'mein']);
  const words = text.match(/\b\w+\b/g) || [];
  
  return words
    .filter(w => w.length > 3 && !stopwords.has(w))
    .slice(0, 20);
}

function calculateSimilarity(keywords1, keywords2) {
  const set1 = new Set(keywords1);
  const set2 = new Set(keywords2);
  
  const intersection = [...set1].filter(w => set2.has(w)).length;
  const union = new Set([...set1, ...set2]).size;
  
  return union > 0 ? (intersection / union) * 100 : 0;
}