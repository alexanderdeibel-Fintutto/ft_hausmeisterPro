import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { building_id, open_tasks } = await req.json();

    if (!open_tasks || open_tasks.length === 0) {
      return Response.json({ error: 'open_tasks erforderlich' }, { status: 400 });
    }

    // Check rate limit
    const { allowed } = await base44.functions.invoke('rateLimitMiddleware', {
      featureKey: 'resource_allocator'
    });

    if (!allowed) {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Get team members and their availability
    const teamMembers = await base44.entities.TeamMember.filter({
      building_id
    });

    // Prepare allocation prompt
    const taskSummary = open_tasks.map(t => 
      `- ${t.title} (Typ: ${t.task_type}, Priorität: ${t.priority}, Dauer: ${t.estimated_duration_minutes}min)`
    ).join('\n');

    const teamSummary = (teamMembers || []).map(m => 
      `- ${m.name} (Verfügbar: ${m.available_hours}h, Fähigkeiten: ${m.skills?.join(', ') || 'allgemein'})`
    ).join('\n');

    const response = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: `Optimiere die Zuweisung dieser Aufgaben an Teamitglieder:

Offene Aufgaben:
${taskSummary}

Verfügbare Teamitglieder:
${teamSummary}

Antworte im JSON-Format mit optimalen Zuweisungen:
{
  "allocations": [
    {
      "task_id": "id",
      "task_title": "titel",
      "assigned_to": "name",
      "reason": "Begründung",
      "confidence": 0.95,
      "estimated_start": "2026-01-31"
    }
  ],
  "notes": "Allgemeine Notizen"
}`,
      systemPrompt: 'Du bist ein Ressourcen-Planungs-Experte. Optimiere Aufgabenzuweisungen basierend auf Fähigkeiten, Verfügbarkeit und Priorität.',
      userId: user.email,
      featureKey: 'resource_allocator',
      maxTokens: 1024
    });

    let allocations = {};
    try {
      const responseText = response.data?.response || response.data?.message || '{}';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        allocations = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.error('Failed to parse allocations:', parseErr);
    }

    return Response.json({
      success: true,
      building_id,
      allocations: allocations.allocations || [],
      notes: allocations.notes,
      cost_eur: response.data?.cost_eur
    });
  } catch (error) {
    console.error('Resource Allocator Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});