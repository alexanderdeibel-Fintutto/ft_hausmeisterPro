import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin only' }, { status: 403 });
    }

    const results = {
      timestamp: new Date().toISOString(),
      user: user.email,
      checks: {
        auth: null,
        entities: {},
        data_integrity: {},
        dependencies: {}
      },
      status: 'SUCCESS'
    };

    // 1. Auth Check
    try {
      results.checks.auth = {
        status: 'OK',
        user_email: user.email,
        user_role: user.role,
        is_authenticated: !!user.id
      };
    } catch (e) {
      results.checks.auth = { status: 'ERROR', message: e.message };
      results.status = 'FAILED';
    }

    // 2. Entity Existence & Count Check
    const entities = [
      'Task', 'TimeEntry', 'Report', 'ScheduledReport',
      'Document', 'CostEntry', 'BudgetAllocation',
      'Notification', 'DoNotDisturb'
    ];

    for (const entity of entities) {
      try {
        const data = await base44.asServiceRole.entities[entity].list();
        results.checks.entities[entity] = {
          status: 'OK',
          record_count: data.length
        };
      } catch (e) {
        results.checks.entities[entity] = {
          status: 'ERROR',
          message: e.message
        };
        results.status = 'FAILED';
      }
    }

    // 3. Data Integrity Checks
    // Check Tasks with dependencies
    try {
      const tasksWithDeps = await base44.asServiceRole.entities.Task.filter({ dependency_ids: { $exists: true } });
      results.checks.data_integrity.tasks_with_dependencies = {
        status: 'OK',
        count: tasksWithDeps.length
      };
    } catch (e) {
      results.checks.data_integrity.tasks_with_dependencies = { status: 'ERROR', message: e.message };
    }

    // Check recurring tasks
    try {
      const recurringTasks = await base44.asServiceRole.entities.Task.filter({ is_recurring: true });
      results.checks.data_integrity.recurring_tasks = {
        status: 'OK',
        count: recurringTasks.length
      };
    } catch (e) {
      results.checks.data_integrity.recurring_tasks = { status: 'ERROR', message: e.message };
    }

    // Check tasks with checklists
    try {
      const tasksWithChecklists = await base44.asServiceRole.entities.Task.filter({ checklist_items: { $exists: true } });
      results.checks.data_integrity.tasks_with_checklists = {
        status: 'OK',
        count: tasksWithChecklists.length
      };
    } catch (e) {
      results.checks.data_integrity.tasks_with_checklists = { status: 'ERROR', message: e.message };
    }

    // Check time entries
    try {
      const timeEntries = await base44.asServiceRole.entities.TimeEntry.list();
      const totalMinutes = timeEntries.reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0);
      results.checks.data_integrity.time_entries = {
        status: 'OK',
        count: timeEntries.length,
        total_tracked_minutes: totalMinutes,
        total_tracked_hours: (totalMinutes / 60).toFixed(2)
      };
    } catch (e) {
      results.checks.data_integrity.time_entries = { status: 'ERROR', message: e.message };
    }

    // Check cost entries
    try {
      const costEntries = await base44.asServiceRole.entities.CostEntry.list();
      const totalCost = costEntries.reduce((sum, entry) => sum + (entry.total_cost || 0), 0);
      results.checks.data_integrity.cost_entries = {
        status: 'OK',
        count: costEntries.length,
        total_cost: totalCost.toFixed(2)
      };
    } catch (e) {
      results.checks.data_integrity.cost_entries = { status: 'ERROR', message: e.message };
    }

    // Check reports
    try {
      const reports = await base44.asServiceRole.entities.Report.list();
      const scheduledReports = await base44.asServiceRole.entities.ScheduledReport.list();
      results.checks.data_integrity.reports = {
        status: 'OK',
        total_reports: reports.length,
        scheduled_reports: scheduledReports.length
      };
    } catch (e) {
      results.checks.data_integrity.reports = { status: 'ERROR', message: e.message };
    }

    // 4. Dependencies Check
    try {
      const allTasks = await base44.asServiceRole.entities.Task.list();
      let cycleDetected = false;
      const visited = new Set();
      const recursionStack = new Set();

      function hasCycle(taskId, visited, stack) {
        if (stack.has(taskId)) return true;
        if (visited.has(taskId)) return false;

        visited.add(taskId);
        stack.add(taskId);

        const task = allTasks.find(t => t.id === taskId);
        if (task?.dependency_ids?.length > 0) {
          for (const depId of task.dependency_ids) {
            if (hasCycle(depId, visited, stack)) return true;
          }
        }

        stack.delete(taskId);
        return false;
      }

      for (const task of allTasks) {
        if (!visited.has(task.id)) {
          if (hasCycle(task.id, visited, recursionStack)) {
            cycleDetected = true;
            break;
          }
        }
      }

      results.checks.dependencies.cycle_check = {
        status: cycleDetected ? 'WARNING' : 'OK',
        has_cycles: cycleDetected,
        total_tasks_checked: allTasks.length
      };
      if (cycleDetected) results.status = 'WARNING';
    } catch (e) {
      results.checks.dependencies.cycle_check = { status: 'ERROR', message: e.message };
    }

    // Check broken dependencies
    try {
      const allTasks = await base44.asServiceRole.entities.Task.list();
      let brokenDeps = 0;

      for (const task of allTasks) {
        if (task.dependency_ids?.length > 0) {
          for (const depId of task.dependency_ids) {
            if (!allTasks.find(t => t.id === depId)) {
              brokenDeps++;
            }
          }
        }
      }

      results.checks.dependencies.broken_dependencies = {
        status: brokenDeps === 0 ? 'OK' : 'WARNING',
        count: brokenDeps
      };
      if (brokenDeps > 0) results.status = 'WARNING';
    } catch (e) {
      results.checks.dependencies.broken_dependencies = { status: 'ERROR', message: e.message };
    }

    return Response.json(results, { status: results.status === 'FAILED' ? 500 : 200 });
  } catch (error) {
    return Response.json({ error: error.message, status: 'ERROR' }, { status: 500 });
  }
});