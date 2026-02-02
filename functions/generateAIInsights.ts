import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { dataType = 'tasks', timeRange = '30d' } = body;

    // Calculate time range
    const now = new Date();
    const startDate = new Date(now.getTime() - getDaysFromRange(timeRange) * 24 * 60 * 60 * 1000);

    let insights = [];

    // Get tasks data
    const tasks = await base44.entities.Task.filter({ created_by: user.email }, '-updated_date', 100);
    const recentTasks = tasks.filter(t => new Date(t.created_date) >= startDate);

    // Calculate metrics
    const completedTasks = recentTasks.filter(t => t.status === 'completed').length;
    const totalTasks = recentTasks.length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0;

    // Insight 1: Completion rate
    if (completionRate >= 80) {
      insights.push({
        id: 'high_completion',
        type: 'positive',
        title: 'Hohe Abschlussquote',
        description: `Sie haben ${completionRate}% Ihrer Aufgaben in den letzten ${timeRange} abgeschlossen.`,
        metric: 'Completion Rate',
        impact: `+${completionRate - 50}%`
      });
    } else if (completionRate < 30) {
      insights.push({
        id: 'low_completion',
        type: 'warning',
        title: 'Niedrige Abschlussquote',
        description: `Nur ${completionRate}% Ihrer Aufgaben wurden abgeschlossen.`,
        metric: 'Completion Rate',
        impact: `-${50 - completionRate}%`
      });
    }

    // Insight 2: Activity trend
    if (recentTasks.length > 20) {
      insights.push({
        id: 'high_activity',
        type: 'positive',
        title: 'Hohe Aktivität erkannt',
        description: `Sie haben ${recentTasks.length} Aufgaben in diesem Zeitraum erstellt.`,
        metric: 'Activity Level',
        impact: '+25%'
      });
    }

    // Insight 3: Overdue tasks
    const overdueTasks = tasks.filter(t => {
      return t.due_date && new Date(t.due_date) < now && t.status !== 'completed';
    });
    
    if (overdueTasks.length > 0) {
      insights.push({
        id: 'overdue_alert',
        type: 'warning',
        title: 'Überfällige Aufgaben',
        description: `Sie haben ${overdueTasks.length} überfällige Aufgaben.`,
        metric: 'Overdue Count',
        impact: `-${overdueTasks.length * 5}%`
      });
    }

    return Response.json({ insights, timestamp: new Date().toISOString() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function getDaysFromRange(range) {
  const map = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  return map[range] || 30;
}