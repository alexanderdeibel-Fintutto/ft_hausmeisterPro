import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { orgId, periodStart, periodEnd, period = 'weekly' } = body;

    if (!orgId || !periodStart || !periodEnd) {
      return Response.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Get all tasks for the period
    const tasks = await base44.asServiceRole.entities.Task.filter({
      org_id: orgId
    });

    const periodStartDate = new Date(periodStart);
    const periodEndDate = new Date(periodEnd);

    // Filter tasks completed in period
    const completedTasks = tasks.filter(task => {
      if (!task.completed_at) return false;
      const completedDate = new Date(task.completed_at);
      return completedDate >= periodStartDate && completedDate <= periodEndDate;
    });

    // Calculate statistics
    const statistics = {
      total_completed: completedTasks.length,
      total_time_spent: 0,
      by_priority: {
        low: 0,
        normal: 0,
        high: 0,
        urgent: 0
      },
      by_type: {},
      by_assignee: {},
      average_completion_time_hours: 0
    };

    let totalCompletionTime = 0;

    for (const task of completedTasks) {
      // Count by priority
      if (statistics.by_priority[task.priority]) {
        statistics.by_priority[task.priority]++;
      }

      // Count by type
      if (!statistics.by_type[task.task_type]) {
        statistics.by_type[task.task_type] = 0;
      }
      statistics.by_type[task.task_type]++;

      // Count by assignee
      if (task.assigned_to) {
        if (!statistics.by_assignee[task.assigned_to]) {
          statistics.by_assignee[task.assigned_to] = {
            count: 0,
            names: []
          };
        }
        statistics.by_assignee[task.assigned_to].count++;
      }

      // Calculate completion time
      if (task.started_at && task.completed_at) {
        const startTime = new Date(task.started_at);
        const endTime = new Date(task.completed_at);
        const hours = (endTime - startTime) / (1000 * 60 * 60);
        totalCompletionTime += hours;
      }
    }

    if (completedTasks.length > 0) {
      statistics.average_completion_time_hours = (
        totalCompletionTime / completedTasks.length
      ).toFixed(2);
    }

    // Create report
    const title = `${period === 'weekly' ? 'Wöchentlich' : 'Monatlich'} Task-Bericht: ${periodStart} bis ${periodEnd}`;

    const reportData = {
      org_id: orgId,
      report_type: 'task_summary',
      period: period,
      period_start: periodStart,
      period_end: periodEnd,
      title: title,
      description: `Task-Zusammenfassung für ${period === 'weekly' ? 'die Woche' : 'den Monat'}`,
      data: {
        tasks: completedTasks.map(t => ({
          id: t.id,
          title: t.title,
          priority: t.priority,
          task_type: t.task_type,
          assigned_to: t.assigned_to,
          completed_at: t.completed_at,
          estimated_cost: t.estimated_cost,
          actual_cost: t.actual_cost
        }))
      },
      summary: statistics,
      generated_by: user.id
    };

    // Save report
    const report = await base44.asServiceRole.entities.Report.create(reportData);

    return Response.json({
      success: true,
      report: report,
      statistics: statistics
    });
  } catch (error) {
    console.error('Error generating task report:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});