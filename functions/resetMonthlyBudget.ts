import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  try {
    // Only allow service role to call this
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const now = new Date();
    const dayOfMonth = now.getDate();

    // Only run on the 1st of the month
    if (dayOfMonth !== 1) {
      return Response.json({ 
        success: false, 
        message: `Not the 1st of the month (today is ${dayOfMonth})` 
      });
    }

    // Get all AI Usage Logs from previous month
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const logs = await base44.entities.AIUsageLog.filter?.({
      created_date: { 
        $gte: lastMonth.toISOString(),
        $lte: endOfLastMonth.toISOString()
      }
    }).catch(() => []);

    const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;

    // Log this as archive/summary
    await base44.entities.AIUsageLog.create({
      user_email: 'system',
      feature: 'budget_reset',
      model: 'none',
      input_tokens: 0,
      output_tokens: 0,
      cost_eur: 0,
      success: true,
      error_message: `Monthly reset - Previous month total: €${totalCost.toFixed(2)}`,
      context_type: 'admin',
      request_metadata: {
        month: lastMonth.toISOString().substring(0, 7),
        logs_archived: logs?.length || 0,
        total_cost: totalCost
      }
    });

    return Response.json({ 
      success: true, 
      message: 'Budget reset initiated',
      previous_month_cost: totalCost,
      logs_archived: logs?.length || 0
    });

  } catch (error) {
    console.error('Budget reset error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});