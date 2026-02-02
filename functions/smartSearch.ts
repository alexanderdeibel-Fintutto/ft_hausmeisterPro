import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { query, filters = {} } = body;

    if (!query || query.trim().length === 0) {
      return Response.json({ error: 'Query is required' }, { status: 400 });
    }

    // Alle Konversationen des Benutzers laden
    const conversations = await base44.entities.MietrechtConversation.filter({
      user_id: user.id,
      is_archived: false
    }, '-created_date', 1000);

    // Grundlegende Text-Suche
    const queryLower = query.toLowerCase();
    let results = conversations.filter(conv => {
      const titleMatch = conv.title?.toLowerCase().includes(queryLower);
      const contentMatch = conv.messages?.some(m => 
        m.content?.toLowerCase().includes(queryLower)
      );
      return titleMatch || contentMatch;
    });

    // Filter anwenden
    if (filters.topic) {
      results = results.filter(c => c.topic === filters.topic);
    }
    if (filters.tags && filters.tags.length > 0) {
      results = results.filter(c => 
        c.tags?.some(tag => filters.tags.includes(tag))
      );
    }
    if (filters.favoritesOnly) {
      results = results.filter(c => c.is_favorite);
    }
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      results = results.filter(c => new Date(c.created_date) >= fromDate);
    }
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      results = results.filter(c => new Date(c.created_date) <= toDate);
    }

    // Ranking basierend auf Relevanz
    const rankedResults = results.map(conv => {
      let score = 0;

      // Title Match bekommt höheres Gewicht
      if (conv.title?.toLowerCase().includes(queryLower)) {
        score += 10;
      }

      // Häufigkeit des Suchbegriffs im Text
      const contentMatches = conv.messages?.filter(m => 
        m.content?.toLowerCase().includes(queryLower)
      ).length || 0;
      score += contentMatches * 2;

      // Favoriten bekommen Boost
      if (conv.is_favorite) {
        score += 5;
      }

      // Neuere Konversationen bekommen Boost
      const ageInDays = (new Date() - new Date(conv.created_date)) / (1000 * 60 * 60 * 24);
      score += Math.max(0, 10 - ageInDays / 30);

      return { ...conv, score };
    }).sort((a, b) => b.score - a.score);

    // Ähnliche Konversationen finden (verwandte Themen)
    const topResult = rankedResults[0];
    let suggestedConversations = [];

    if (topResult) {
      suggestedConversations = conversations
        .filter(c => 
          c.id !== topResult.id && 
          (c.topic === topResult.topic || 
           c.tags?.some(tag => topResult.tags?.includes(tag)))
        )
        .slice(0, 3);
    }

    return Response.json({
      success: true,
      query,
      resultCount: rankedResults.length,
      results: rankedResults.slice(0, 10),
      suggestedConversations
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});