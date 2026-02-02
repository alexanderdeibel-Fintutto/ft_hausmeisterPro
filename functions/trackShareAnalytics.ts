import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, share_id, document_id, source_app } = body;

    if (!action || !share_id) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Log analytics event (optional, may not be available in all contexts)
    try {
      if (base44.analytics?.track) {
        base44.analytics.track({
          eventName: `share_${action}`,
          properties: {
            share_id,
            document_id,
            source_app,
            user_email: user.email
          }
        });
      }
    } catch (e) {
      console.warn('Analytics tracking skipped:', e.message);
    }

    return Response.json({ 
      success: true, 
      message: `Share ${action} tracked`,
      share_id,
      document_id,
      source_app
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});