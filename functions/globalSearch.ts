import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query } = await req.json();
    const q = query.toLowerCase();

    // Search across multiple entities
    const [cases, documents, comments] = await Promise.all([
      base44.entities.CaseStatus.filter({ user_id: user.id }),
      base44.entities.Document.filter({ user_id: user.id }),
      base44.entities.CaseComment.filter({ user_email: user.email })
    ]);

    const results = [];

    // Search cases
    cases?.forEach(c => {
      if (c.title?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q)) {
        results.push({
          type: 'Fall',
          title: c.title,
          preview: c.description?.substring(0, 100),
          url: `/CaseTracker`
        });
      }
    });

    // Search documents
    documents?.forEach(d => {
      if (d.title?.toLowerCase().includes(q)) {
        results.push({
          type: 'Dokument',
          title: d.title,
          preview: d.file_type,
          url: d.file_url
        });
      }
    });

    // Search comments
    comments?.forEach(c => {
      if (c.content?.toLowerCase().includes(q)) {
        results.push({
          type: 'Kommentar',
          title: `Kommentar zu Fall`,
          preview: c.content?.substring(0, 100),
          url: `/CaseTracker`
        });
      }
    });

    return Response.json({
      results: results.slice(0, 10)
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});