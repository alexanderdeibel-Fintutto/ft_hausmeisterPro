import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tasks } = await req.json();

    if (!tasks || tasks.length === 0) {
      return Response.json({ error: 'tasks erforderlich' }, { status: 400 });
    }

    // Check rate limit
    const { allowed } = await base44.functions.invoke('rateLimitMiddleware', {
      featureKey: 'task_prioritizer'
    });

    if (!allowed) {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const taskSummary = tasks.map(t => 
      `- ID: ${t.id}, Titel: ${t.title}, Typ: ${t.task_type}, Priorität: ${t.priority}, Fällig: ${t.due_date || 'Keine'}`
    ).join('\n');

    const response = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: `Priorisiere diese Aufgaben intelligent:

Aufgaben:
${taskSummary}

Antworte im JSON-Format:
{
  "prioritized_tasks": [
    {
      "task_id": "id",
      "title": "titel",
      "new_priority": "low|normal|high|urgent",
      "reasoning": "Begründung",
      "urgency_score": 0-100,
      "impact_score": 0-100,
      "effort_score": 0-100
    }
  ],
  "summary": "Kurze Zusammenfassung"
}`,
      systemPrompt: 'Du bist ein Projekt-Manager-Experte. Priorisiere Aufgaben basierend auf Dringlichkeit, Impact und Ressourcenaufwand.',
      userId: user.email,
      featureKey: 'task_prioritizer',
      maxTokens: 512
    });

    let prioritization = {};
    try {
      const responseText = response.data?.response || response.data?.message || '{}';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        prioritization = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.error('Failed to parse prioritization:', parseErr);
    }

    // Update tasks in database
    for (const task of prioritization.prioritized_tasks || []) {
      try {
        await base44.entities.Task.update(task.task_id, {
          priority: task.new_priority
        });
      } catch (err) {
        console.error(`Failed to update task ${task.task_id}:`, err);
      }
    }

    return Response.json({
      success: true,
      prioritized_count: (prioritization.prioritized_tasks || []).length,
      prioritization: prioritization.prioritized_tasks || [],
      summary: prioritization.summary,
      cost_eur: response.data?.cost_eur
    });
  } catch (error) {
    console.error('Task Prioritizer Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});