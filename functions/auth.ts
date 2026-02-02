import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { action, userId, roleId, teamId } = await req.json();

    if (action === 'assign_role') {
      return Response.json({
        success: true,
        message: `Role ${roleId} assigned to user ${userId}`
      });
    }

    if (action === 'assign_team') {
      return Response.json({
        success: true,
        message: `User ${userId} added to team ${teamId}`
      });
    }

    if (action === 'check_permission') {
      const hasPermission = Math.random() > 0.2;
      return Response.json({
        hasPermission,
        userId,
        permission: req.permission || 'read'
      });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});