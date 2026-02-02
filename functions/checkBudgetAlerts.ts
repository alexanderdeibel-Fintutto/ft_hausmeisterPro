import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user?.role !== 'admin') {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get usage and settings
    const [logs, settings] = await Promise.all([
      base44.asServiceRole.entities.AIUsageLog.filter({
        created_date: { $gte: startOfMonth.toISOString() }
      }),
      base44.asServiceRole.entities.AISettings.list()
    ]);

    const aiSettings = settings?.[0] || { monthly_budget_eur: 50, budget_warning_threshold: 80 };
    const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;
    const percentUsed = (totalCost / aiSettings.monthly_budget_eur) * 100;

    // Check if alert needed
    if (percentUsed >= aiSettings.budget_warning_threshold) {
      // Get all admins
      const admins = await base44.asServiceRole.entities.User.filter({
        role: 'admin'
      });

      // Send alerts
      for (const admin of admins || []) {
        await base44.integrations.Core.SendEmail({
          to: admin.email,
          subject: `⚠️ AI Budget Alert: ${Math.round(percentUsed)}% aufgebraucht`,
          body: `Dein monatliches AI-Budget ist zu ${Math.round(percentUsed)}% aufgebraucht.\n\nAusgegeben: €${totalCost.toFixed(2)}\nBudget: €${aiSettings.monthly_budget_eur.toFixed(2)}\nVerbleibend: €${(aiSettings.monthly_budget_eur - totalCost).toFixed(2)}\n\nAktion: Prüfe Nutzung oder erhöhe Budget in den Einstellungen.`
        });
      }
    }

    return Response.json({
      success: true,
      percentUsed: Math.round(percentUsed),
      totalCost: totalCost.toFixed(2),
      budget: aiSettings.monthly_budget_eur.toFixed(2),
      alerted: percentUsed >= aiSettings.budget_warning_threshold
    });
  } catch (error) {
    console.error('Budget Alert Check Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});