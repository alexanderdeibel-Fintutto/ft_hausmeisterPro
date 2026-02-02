import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    // GET /api/cases
    if (method === 'GET' && path === '/api/cases') {
      const cases = await base44.entities.CaseStatus.filter(
        { user_id: user.id },
        '-created_date',
        100
      );
      return Response.json(cases);
    }

    // POST /api/cases
    if (method === 'POST' && path === '/api/cases') {
      const data = await req.json();
      const newCase = await base44.entities.CaseStatus.create({
        user_id: user.id,
        title: data.title,
        case_type: data.case_type || 'sonstiges',
        description: data.description || ''
      });
      return Response.json(newCase, { status: 201 });
    }

    // GET /api/cases/:id
    if (method === 'GET' && path.match(/^\/api\/cases\/[^\/]+$/)) {
      const id = path.split('/').pop();
      const cases = await base44.entities.CaseStatus.filter(
        { id, user_id: user.id }
      );
      if (!cases || cases.length === 0) {
        return Response.json({ error: 'Not found' }, { status: 404 });
      }
      return Response.json(cases[0]);
    }

    // PUT /api/cases/:id
    if (method === 'PUT' && path.match(/^\/api\/cases\/[^\/]+$/)) {
      const id = path.split('/').pop();
      const data = await req.json();
      await base44.entities.CaseStatus.update(id, data);
      return Response.json({ success: true });
    }

    // DELETE /api/cases/:id
    if (method === 'DELETE' && path.match(/^\/api\/cases\/[^\/]+$/)) {
      const id = path.split('/').pop();
      await base44.entities.CaseStatus.delete(id);
      return Response.json({ success: true });
    }

    return Response.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});