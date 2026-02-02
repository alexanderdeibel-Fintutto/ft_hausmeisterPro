import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { query = '', filters = {}, limit = 20, offset = 0 } = body;

    const results = [];

    // Search in tasks
    if (!filters.type || filters.type.includes('tasks')) {
      const tasks = await base44.entities.Task.filter(
        { created_by: user.email },
        '-updated_date',
        limit
      );

      const matchedTasks = tasks.filter(t => 
        query.length === 0 ||
        t.title.toLowerCase().includes(query.toLowerCase()) ||
        t.description?.toLowerCase().includes(query.toLowerCase())
      );

      matchedTasks.forEach(task => {
        results.push({
          id: task.id,
          type: 'task',
          title: task.title,
          description: task.description || 'Keine Beschreibung',
          category: task.task_type,
          tags: [task.priority, task.status],
          date: task.updated_date,
          relevance: calculateRelevance(task.title, query),
          link: `/task/${task.id}`
        });
      });
    }

    // Search in documents
    if (!filters.type || filters.type.includes('documents')) {
      const documents = await base44.entities.Document.filter(
        { uploaded_by: user.email },
        '-updated_date',
        limit
      );

      const matchedDocs = documents.filter(d =>
        query.length === 0 ||
        d.title.toLowerCase().includes(query.toLowerCase()) ||
        d.description?.toLowerCase().includes(query.toLowerCase())
      );

      matchedDocs.forEach(doc => {
        results.push({
          id: doc.id,
          type: 'document',
          title: doc.title,
          description: doc.description || doc.file_name,
          category: doc.document_type,
          tags: doc.tags || [],
          date: doc.updated_date,
          relevance: calculateRelevance(doc.title, query),
          link: `/document/${doc.id}`
        });
      });
    }

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);

    // Calculate facets
    const facets = generateFacets(results);

    return Response.json({
      results: results.slice(offset, offset + limit),
      total: results.length,
      facets,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function calculateRelevance(text, query) {
  if (!query) return 0.5;
  
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  
  // Exact match = 1.0
  if (lowerText === lowerQuery) return 1.0;
  
  // Starts with = 0.8
  if (lowerText.startsWith(lowerQuery)) return 0.8;
  
  // Contains = 0.6
  if (lowerText.includes(lowerQuery)) return 0.6;
  
  // Partial match
  const matches = lowerQuery.split(' ').filter(word => lowerText.includes(word)).length;
  return 0.3 + (matches / lowerQuery.split(' ').length) * 0.3;
}

function generateFacets(results) {
  const categories = new Map();
  const types = new Map();

  results.forEach(result => {
    // Count by category
    if (result.category) {
      categories.set(result.category, (categories.get(result.category) || 0) + 1);
    }
    
    // Count by type
    types.set(result.type, (types.get(result.type) || 0) + 1);
  });

  return [
    {
      id: 'type',
      label: 'Typ',
      values: Array.from(types.entries()).map(([name, count]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count
      }))
    },
    {
      id: 'category',
      label: 'Kategorie',
      values: Array.from(categories.entries()).map(([name, count]) => ({
        name,
        count
      }))
    }
  ];
}