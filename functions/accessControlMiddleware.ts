import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      resourceType,
      resourceId,
      sourceApp,
      targetApp,
      requiredAction = 'read',
      sourceOrgId
    } = await req.json();

    // Check if user created the resource
    if (resourceType === 'Document' || resourceType === 'Task') {
      const resource = await base44.entities[resourceType].get(resourceId);
      
      if (!resource) {
        return Response.json({ error: 'Resource not found' }, { status: 404 });
      }

      // Owner has full access
      if (resource.created_by === user.email) {
        await base44.asServiceRole.entities.AuditLog.create({
          user_email: user.email,
          action: requiredAction,
          entity_type: resourceType,
          entity_id: resourceId,
          source_app: sourceApp,
          target_app: targetApp,
          is_cross_app: sourceApp !== targetApp
        });

        return Response.json({ allowed: true, reason: 'owner' });
      }
    }

    // Check if resource is shared with user
    const shares = await base44.asServiceRole.entities.DocumentShare.filter({
      shared_with_email: user.email,
      document_id: resourceId,
      status: 'active'
    });

    if (shares.length === 0) {
      return Response.json({ allowed: false, reason: 'no_access' }, { status: 403 });
    }

    const share = shares[0];
    const isExpired = share.expires_at && new Date(share.expires_at) < new Date();

    if (isExpired) {
      return Response.json({ allowed: false, reason: 'expired' }, { status: 403 });
    }

    // Check action against access level
    const accessLevels = {
      'view': ['read'],
      'download': ['read', 'download'],
      'edit': ['read', 'download', 'edit', 'update']
    };

    const allowedActions = accessLevels[share.access_level] || [];
    const hasPermission = allowedActions.includes(requiredAction);

    await base44.asServiceRole.entities.AuditLog.create({
      user_email: user.email,
      action: requiredAction,
      entity_type: resourceType,
      entity_id: resourceId,
      source_app: sourceApp,
      target_app: targetApp,
      is_cross_app: sourceApp !== targetApp
    });

    return Response.json({
      allowed: hasPermission,
      reason: hasPermission ? 'shared' : 'insufficient_permissions',
      accessLevel: share.access_level
    }, { status: hasPermission ? 200 : 403 });
  } catch (error) {
    console.error('Access control error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});