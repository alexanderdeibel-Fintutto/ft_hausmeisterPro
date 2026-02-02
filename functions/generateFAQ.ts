import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all conversations
    const conversations = await base44.entities.MietrechtConversation.filter({
      user_id: user.id,
      is_archived: false
    }, '-created_date', 100);

    // Extract questions and group by topic
    const topicMap = {};

    conversations.forEach(conv => {
      const topic = conv.topic || 'sonstiges';
      if (!topicMap[topic]) {
        topicMap[topic] = [];
      }

      // Get first user question and first assistant answer
      const userMsg = conv.messages?.find(m => m.role === 'user');
      const assistantMsg = conv.messages?.find(m => m.role === 'assistant');

      if (userMsg && assistantMsg) {
        topicMap[topic].push({
          question: userMsg.content,
          answer: assistantMsg.content,
          conversation_id: conv.id,
          count: 1
        });
      }
    });

    // Find duplicate questions and combine
    const faqItems = [];
    Object.entries(topicMap).forEach(([topic, items]) => {
      const questionMap = {};

      items.forEach(item => {
        const normalized = normalizeQuestion(item.question);
        if (!questionMap[normalized]) {
          questionMap[normalized] = {
            question: item.question,
            answer: item.answer,
            count: 1,
            conversation_ids: [item.conversation_id]
          };
        } else {
          questionMap[normalized].count++;
          questionMap[normalized].conversation_ids.push(item.conversation_id);
        }
      });

      Object.values(questionMap).forEach(item => {
        faqItems.push({
          question: item.question,
          answer: item.answer,
          category: topic,
          frequency: item.count,
          source_conversation_ids: item.conversation_ids,
          is_published: item.count >= 2 // Auto-publish if asked 2+ times
        });
      });
    });

    // Sort by frequency
    faqItems.sort((a, b) => b.frequency - a.frequency);

    return Response.json({
      faq_items: faqItems,
      total_count: faqItems.length
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function normalizeQuestion(question) {
  return question
    .toLowerCase()
    .replace(/[?!.,]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3)
    .slice(0, 5)
    .join(' ');
}