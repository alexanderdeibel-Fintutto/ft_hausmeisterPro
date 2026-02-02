import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, shareId, action = 'view' } = await req.json();

    if (!documentId && !shareId) {
      return Response.json({ error: 'documentId or shareId required' }, { status: 400 });
    }

    // Get share details
    let share;
    if (shareId) {
      const shares = await base44.asServiceRole.entities.DocumentShare.filter({
        id: shareId
      });
      share = shares[0];
    } else {
      const shares = await base44.asServiceRole.entities.DocumentShare.filter({
        document_id: documentId,
        shared_with_email: user.email,
        status: 'active'
      });
      share = shares[0];
    }

    if (!share) {
      return Response.json({ 
        allowed: false, 
        reason: 'No active share found' 
      }, { status: 403 });
    }

    // Check if share is expired
    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return Response.json({ 
        allowed: false, 
        reason: 'Share expired' 
      }, { status: 403 });
    }

    // Check permission for action
    const permissions = share.permissions || getDefaultPermissions(share.access_level);
    const actionPermissionMap = {
      view: 'view',
      download: 'download',
      edit: 'edit',
      share: 'share',
      delete: 'delete'
    };

    const requiredPermission = actionPermissionMap[action];
    if (requiredPermission && !permissions[requiredPermission]) {
      return Response.json({ 
        allowed: false, 
        reason: `Permission denied for action: ${action}` 
      }, { status: 403 });
    }

    // Check IP restrictions
    if (share.restrictions?.ipWhitelist && share.restrictions.ipWhitelist.length > 0) {
      const clientIp = req.headers.get('x-forwarded-for') || 
                       req.headers.get('x-real-ip') || 
                       req.headers.get('cf-connecting-ip');
      
      if (!share.restrictions.ipWhitelist.includes(clientIp)) {
        return Response.json({ 
          allowed: false, 
          reason: 'IP not whitelisted' 
        }, { status: 403 });
      }
    }

    // Check time restrictions
    if (share.restrictions?.timeRestriction?.enabled) {
      const now = new Date();
      const userTz = share.restrictions.timeRestriction.timezone || 'Europe/Berlin';
      const timeStr = now.toLocaleString('de-DE', { 
        timeZone: userTz,
        hour: '2-digit',
        minute: '2-digit'
      });

      const [hours, minutes] = timeStr.split(':').map(Number);
      const currentMinutes = hours * 60 + minutes;
      
      const [startH, startM] = share.restrictions.timeRestriction.startTime.split(':').map(Number);
      const [endH, endM] = share.restrictions.timeRestriction.endTime.split(':').map(Number);
      
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;

      if (currentMinutes < startMinutes || currentMinutes > endMinutes) {
        return Response.json({ 
          allowed: false, 
          reason: 'Access outside allowed time window' 
        }, { status: 403 });
      }
    }

    // Log successful access
    try {
      await base44.asServiceRole.entities.AuditLog.create({
        user_email: user.email,
        action: action,
        entity_type: 'Document',
        entity_id: documentId,
        source_app: share.source_app,
        ip_address: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip')
      });
    } catch (e) {
      console.warn('Failed to log access:', e);
    }

    return Response.json({ 
      allowed: true, 
      share: {
        id: share.id,
        accessLevel: share.access_level,
        permissions: permissions
      }
    });
  } catch (error) {
    console.error('Validation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function getDefaultPermissions(accessLevel) {
  const defaults = {
    view: { view: true, download: false, edit: false, share: false, delete: false },
    download: { view: true, download: true, edit: false, share: false, delete: false },
    edit: { view: true, download: true, edit: true, share: true, delete: false }
  };
  return defaults[accessLevel] || defaults.view;
}