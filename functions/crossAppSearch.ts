import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query, apps = ['hausmeisterpro', 'mietrecht', 'core'], limit = 20 } = await req.json();

    const results = {
      documents: [],
      tasks: [],
      contacts: []
    };

    // Search documents accessible to user across apps
    try {
      const docs = await base44.entities.Document.filter({
        title: { $ilike: `%${query}%` }
      });

      results.documents = docs
        .filter(doc => {
          // Only include if user created it or it's shared with them
          return doc.created_by === user.email;
        })
        .slice(0, limit);
    } catch (error) {
      console.error('Document search error:', error);
    }

    // Search tasks
    try {
      const tasks = await base44.entities.Task.filter({
        title: { $ilike: `%${query}%` }
      });

      results.tasks = tasks
        .filter(task => task.assigned_to === user.email || task.created_by === user.email)
        .slice(0, limit);
    } catch (error) {
      console.error('Task search error:', error);
    }

    return Response.json({
      success: true,
      query,
      results,
      totalResults: results.documents.length + results.tasks.length + results.contacts.length
    });
  } catch (error) {
    console.error('Cross-app search error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});