import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  try {
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get current budget status
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [settings, logs] = await Promise.all([
      base44.entities.AISettings.list(),
      base44.entities.AIUsageLog.filter?.({
        created_date: { $gte: startOfMonth.toISOString() },
        feature: { $ne: 'budget_reset' }
      }).catch(() => [])
    ]);

    const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;
    const budget = settings?.[0]?.monthly_budget_eur || 50;
    const exceeded = totalCost >= budget;

    if (exceeded) {
      // Send notification email to admins
      const users = await base44.asServiceRole.entities.User.list();
      const admins = users?.filter(u => u.role === 'admin') || [];

      for (const admin of admins) {
        try {
          await base44.integrations.Core.SendEmail({
            to: admin.email,
            subject: 'AI-Budget Limit erreicht',
            body: `Das monatliche KI-Budget von €${budget.toFixed(2)} wurde erreicht.\n\nCurrent Spend: €${totalCost.toFixed(2)}\n\nAI-Features sind für alle Benutzer deaktiviert bis zum 1. des nächsten Monats.\n\nZur Admin-Seite: [AISettings](${Deno.env.get('APP_URL')}/AISettings)`
          });
        } catch (e) {
          console.error(`Failed to notify admin ${admin.email}:`, e);
        }
      }
    }

    return Response.json({
      budget_exceeded: exceeded,
      total_cost: totalCost,
      budget_limit: budget,
      remaining: Math.max(0, budget - totalCost),
      days_until_reset: 30 - now.getDate() + 1
    });

  } catch (error) {
    console.error('Budget handler error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});