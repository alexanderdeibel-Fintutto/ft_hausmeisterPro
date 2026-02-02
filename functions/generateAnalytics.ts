import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generate Analytics Metrics
 * Calculates KPIs for dashboard
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { org_id, metric_type, period_days = 30 } = await req.json();

    const periodStart = new Date();
    periodStart.setDate(periodStart.getDate() - period_days);
    const periodEnd = new Date();

    let value = 0;
    let previousValue = 0;

    if (metric_type === 'tasks_completed') {
      const tasks = await base44.entities.Task.filter({
        org_id,
        status: 'completed'
      });
      value = tasks.length;
    } else if (metric_type === 'avg_completion_time') {
      const tasks = await base44.entities.Task.filter({
        org_id,
        status: 'completed'
      });
      let totalTime = 0;
      tasks.forEach(t => {
        if (t.started_at && t.completed_at) {
          const hours = (new Date(t.completed_at) - new Date(t.started_at)) / (1000 * 60 * 60);
          totalTime += hours;
        }
      });
      value = tasks.length > 0 ? totalTime / tasks.length : 0;
    } else if (metric_type === 'cost_total') {
      const tasks = await base44.entities.Task.filter({
        org_id
      });
      value = tasks.reduce((sum, t) => sum + (t.actual_cost || 0), 0);
    }

    // Create analytics record
    const analytics = await base44.entities.Analytics.create({
      org_id,
      metric_type,
      period_start: periodStart.toISOString().split('T')[0],
      period_end: periodEnd.toISOString().split('T')[0],
      value,
      previous_value: previousValue,
      unit: metric_type === 'cost_total' ? '€' : metric_type === 'avg_completion_time' ? 'hours' : 'count'
    });

    return Response.json({
      success: true,
      analytics_id: analytics.id,
      metric_type,
      value,
      period_days,
      message: 'Analytics generated'
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});