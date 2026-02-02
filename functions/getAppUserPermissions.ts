import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apps = ['hausmeisterpro', 'mietrecht', 'core'];
    const permissions = {};

    for (const app of apps) {
      permissions[app] = {
        can_read: true,
        can_write: user.role === 'admin',
        can_delete: user.role === 'admin',
        can_share: true,
        can_manage_users: user.role === 'admin'
      };
    }

    return Response.json({
      success: true,
      userEmail: user.email,
      userRole: user.role,
      permissions
    });
  } catch (error) {
    console.error('Permission error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});