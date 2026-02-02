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

    // Get all tasks
    const tasks = await base44.asServiceRole.entities.Task.filter({
      org_id: orgId
    });

    // Get all users
    const users = await base44.asServiceRole.entities.User.list();

    const periodStartDate = new Date(periodStart);
    const periodEndDate = new Date(periodEnd);

    // Calculate user capacity
    const userCapacity = {};

    for (const user of users) {
      const userTasks = tasks.filter(t => t.assigned_to === user.id);

      // Tasks in period
      const tasksInPeriod = userTasks.filter(t => {
        const createdDate = new Date(t.created_at);
        return createdDate >= periodStartDate && createdDate <= periodEndDate;
      });

      // Completed tasks in period
      const completedTasks = tasksInPeriod.filter(t => t.status === 'completed' && t.completed_at);
      const openTasks = tasksInPeriod.filter(t => t.status !== 'completed');

      // Calculate metrics
      let totalHours = 0;
      if (completedTasks.length > 0) {
        completedTasks.forEach(t => {
          if (t.started_at && t.completed_at) {
            const hours = (new Date(t.completed_at) - new Date(t.started_at)) / (1000 * 60 * 60);
            totalHours += hours;
          }
        });
      }

      userCapacity[user.id] = {
        user_name: user.full_name || user.email,
        user_email: user.email,
        assigned_tasks: tasksInPeriod.length,
        completed_tasks: completedTasks.length,
        open_tasks: openTasks.length,
        completion_rate: tasksInPeriod.length > 0
          ? ((completedTasks.length / tasksInPeriod.length) * 100).toFixed(2)
          : 0,
        total_hours_spent: totalHours.toFixed(2),
        average_hours_per_task: completedTasks.length > 0
          ? (totalHours / completedTasks.length).toFixed(2)
          : 0,
        tasks_by_priority: {
          low: tasksInPeriod.filter(t => t.priority === 'low').length,
          normal: tasksInPeriod.filter(t => t.priority === 'normal').length,
          high: tasksInPeriod.filter(t => t.priority === 'high').length,
          urgent: tasksInPeriod.filter(t => t.priority === 'urgent').length
        }
      };
    }

    // Create report
    const title = `${period === 'weekly' ? 'Wöchentlich' : 'Monatlich'} Auslastungsbericht: ${periodStart} bis ${periodEnd}`;

    const reportData = {
      org_id: orgId,
      report_type: 'user_capacity',
      period: period,
      period_start: periodStart,
      period_end: periodEnd,
      title: title,
      description: `Benutzerauslastung für ${period === 'weekly' ? 'die Woche' : 'den Monat'}`,
      data: userCapacity,
      summary: {
        total_users: Object.keys(userCapacity).length,
        average_completion_rate: calculateAverageCompletionRate(userCapacity),
        most_productive_user: findMostProductiveUser(userCapacity),
        average_tasks_per_user: (
          Object.values(userCapacity).reduce((sum, u) => sum + u.assigned_tasks, 0) /
          Object.keys(userCapacity).length
        ).toFixed(2)
      },
      generated_by: user.id
    };

    // Save report
    const report = await base44.asServiceRole.entities.Report.create(reportData);

    return Response.json({
      success: true,
      report: report,
      capacity_data: userCapacity
    });
  } catch (error) {
    console.error('Error generating capacity report:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function calculateAverageCompletionRate(userCapacity) {
  const rates = Object.values(userCapacity).map(u => parseFloat(u.completion_rate));
  return (rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(2);
}

function findMostProductiveUser(userCapacity) {
  let maxCompleted = 0;
  let mostProductive = null;

  for (const [userId, data] of Object.entries(userCapacity)) {
    if (data.completed_tasks > maxCompleted) {
      maxCompleted = data.completed_tasks;
      mostProductive = {
        user_id: userId,
        user_name: data.user_name,
        completed_tasks: data.completed_tasks
      };
    }
  }

  return mostProductive;
}