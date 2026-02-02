import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { resourceType, resourceId, sourceApp, targetApp } = await req.json();

    // Check if user has permission to access resource across apps
    const share = await base44.asServiceRole.entities.DocumentShare.filter({
      shared_with_email: user.email,
      document_id: resourceId,
      source_app: sourceApp,
      target_app: targetApp,
      status: 'active'
    });

    const hasAccess = share.length > 0;
    const accessLevel = share[0]?.access_level || null;
    const expiresAt = share[0]?.expires_at || null;

    // Check if expired
    const isExpired = expiresAt && new Date(expiresAt) < new Date();

    return Response.json({
      success: true,
      hasAccess: hasAccess && !isExpired,
      accessLevel,
      expiresAt,
      isExpired,
      sourceApp,
      targetApp,
      userEmail: user.email
    });
  } catch (error) {
    console.error('Permission check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});