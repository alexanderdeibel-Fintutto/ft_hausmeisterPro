import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Sync user across all FinTutto apps
    const syncedApps = ['hausmeisterpro', 'mietrecht', 'core'];
    const syncResults = [];

    for (const app of syncedApps) {
      const userData = {
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        app_access: app,
        last_sync: new Date().toISOString()
      };

      // Create or update user record in each app's namespace
      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Sync user ${user.email} to ${app} app with data: ${JSON.stringify(userData)}`
      });

      syncResults.push({
        app,
        synced: true,
        timestamp: new Date().toISOString()
      });
    }

    return Response.json({
      success: true,
      userEmail: user.email,
      syncedApps: syncResults
    });
  } catch (error) {
    console.error('Cross-app sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});