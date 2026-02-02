import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { description, building_id, unit_id } = await req.json();

    if (!description) {
      return Response.json({ error: 'description erforderlich' }, { status: 400 });
    }

    // Check rate limit
    const { allowed, reason } = await base44.functions.invoke('rateLimitMiddleware', {
      featureKey: 'task_generator'
    });

    if (!allowed && reason === 'hourly_limit_exceeded') {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Generate tasks via aiCoreService
    const response = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: `Analysiere diese Instandhaltungsbeschreibung und generiere 1-3 konkrete Aufgaben im JSON-Format:
[
  {
    "title": "Aufgabentitel",
    "description": "Detaillierte Beschreibung",
    "task_type": "maintenance|repair|cleaning|inspection",
    "priority": "low|normal|high|urgent",
    "estimated_duration_minutes": 60
  }
]

Beschreibung: ${description}`,
      systemPrompt: 'Du bist ein Facility Management KI-Experte. Generiere konkrete, umsetzbare Instandhaltungsaufgaben.',
      userId: user.email,
      featureKey: 'task_generator',
      maxTokens: 512
    });

    // Parse AI response
    let tasks = [];
    try {
      const responseText = response.data?.response || response.data?.message || '[]';
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        tasks = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.error('Failed to parse task generation:', parseErr);
    }

    // Create tasks in database
    const createdTasks = [];
    for (const taskData of tasks) {
      const task = await base44.entities.Task.create({
        org_id: user.email.split('@')[1], // Placeholder
        building_id,
        unit_id,
        title: taskData.title,
        description: taskData.description,
        task_type: taskData.task_type || 'general',
        priority: taskData.priority || 'normal',
        estimated_duration_minutes: taskData.estimated_duration_minutes,
        status: 'open',
        created_by: user.email
      });
      createdTasks.push(task);
    }

    return Response.json({
      success: true,
      tasksGenerated: createdTasks.length,
      tasks: createdTasks,
      cost_eur: response.data?.cost_eur,
      ai_confidence: tasks.length > 0 ? 'high' : 'low'
    });
  } catch (error) {
    console.error('Task Generator Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});