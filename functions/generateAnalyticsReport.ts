import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user?.role !== 'admin') {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const { days = 30 } = await req.json();
    const startDate = new Date(new Date().getTime() - days * 24 * 60 * 60 * 1000);

    // Get all usage data
    const [usageLogs, perfLogs, errorLogs] = await Promise.all([
      base44.asServiceRole.entities.AIUsageLog.filter({
        created_date: { $gte: startDate.toISOString() }
      }),
      base44.asServiceRole.entities.PerformanceLog.filter({
        created_date: { $gte: startDate.toISOString() }
      }),
      base44.asServiceRole.entities.ErrorLog.filter({
        created_date: { $gte: startDate.toISOString() }
      })
    ]);

    // User activity trends
    const userActivity = {};
    (usageLogs || []).forEach(log => {
      if (!userActivity[log.user_email]) {
        userActivity[log.user_email] = { requests: 0, cost: 0, tokens: 0 };
      }
      userActivity[log.user_email].requests++;
      userActivity[log.user_email].cost += log.cost_eur || 0;
      userActivity[log.user_email].tokens += (log.input_tokens || 0) + (log.output_tokens || 0);
    });

    // Feature popularity
    const featurePopularity = {};
    (usageLogs || []).forEach(log => {
      const feature = log.feature || 'other';
      if (!featurePopularity[feature]) {
        featurePopularity[feature] = { count: 0, cost: 0 };
      }
      featurePopularity[feature].count++;
      featurePopularity[feature].cost += log.cost_eur || 0;
    });

    // Daily trends
    const dailyTrends = {};
    (usageLogs || []).forEach(log => {
      const date = new Date(log.created_date).toISOString().split('T')[0];
      if (!dailyTrends[date]) {
        dailyTrends[date] = { requests: 0, cost: 0, cacheHits: 0 };
      }
      dailyTrends[date].requests++;
      dailyTrends[date].cost += log.cost_eur || 0;
      if ((log.cache_read_tokens || 0) > 0) dailyTrends[date].cacheHits++;
    });

    // Performance insights
    const slowFunctions = (perfLogs || [])
      .sort((a, b) => b.duration_ms - a.duration_ms)
      .slice(0, 10);

    const avgPerformance = {
      avgDuration: perfLogs?.length > 0 ? Math.round(perfLogs.reduce((sum, p) => sum + p.duration_ms, 0) / perfLogs.length) : 0,
      failureRate: perfLogs?.length > 0 ? ((perfLogs.filter(p => p.status === 'failed').length / perfLogs.length) * 100).toFixed(1) : 0,
      totalOperations: perfLogs?.length || 0
    };

    return Response.json({
      success: true,
      period: { days, startDate: startDate.toISOString(), endDate: new Date().toISOString() },
      userActivity: Object.entries(userActivity).map(([email, data]) => ({ email, ...data })).sort((a, b) => b.cost - a.cost),
      featurePopularity: Object.entries(featurePopularity).map(([feature, data]) => ({ feature, ...data })).sort((a, b) => b.cost - a.cost),
      dailyTrends: Object.entries(dailyTrends).map(([date, data]) => ({ date, ...data })),
      slowFunctions: slowFunctions.map(p => ({ function: p.function_name, duration_ms: p.duration_ms, status: p.status })),
      performance: avgPerformance,
      errorStats: {
        totalErrors: errorLogs?.length || 0,
        criticalErrors: errorLogs?.filter(e => e.severity === 'critical').length || 0,
        topErrors: (errorLogs || []).slice(0, 5).map(e => ({ function: e.function_name, count: 1, message: e.error_message.substring(0, 50) }))
      }
    });
  } catch (error) {
    console.error('Analytics Report Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});