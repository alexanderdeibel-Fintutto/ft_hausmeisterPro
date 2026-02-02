import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      action,
      sourceApp,
      targetApp,
      resourceType,
      resourceId,
      sourceOrgId,
      targetOrgId,
      details
    } = await req.json();

    // Log cross-app action centrally
    const auditEntry = await base44.asServiceRole.entities.AuditLog.create({
      user_email: user.email,
      action,
      source_app: sourceApp,
      target_app: targetApp,
      resource_type: resourceType,
      resource_id: resourceId,
      source_org_id: sourceOrgId,
      target_org_id: targetOrgId,
      details: JSON.stringify(details || {}),
      timestamp: new Date().toISOString(),
      is_cross_app: sourceApp !== targetApp
    });

    return Response.json({
      success: true,
      auditId: auditEntry.id,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Audit log error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});