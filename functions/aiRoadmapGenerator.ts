import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { building_id, timeframe_weeks = 12 } = await req.json();

    if (!building_id) {
      return Response.json({ error: 'building_id erforderlich' }, { status: 400 });
    }

    // Check rate limit
    const { allowed } = await base44.functions.invoke('rateLimitMiddleware', {
      featureKey: 'roadmap_generator'
    });

    if (!allowed) {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Get building info and open tasks
    const [building, tasks, budget] = await Promise.all([
      base44.entities.Building.get(building_id),
      base44.entities.Task.filter({ building_id }),
      base44.entities.BudgetAllocation.filter({ building_id })
    ]);

    const buildingInfo = building?.name || 'Gebäude';
    const taskSummary = (tasks || []).slice(0, 10).map(t => `${t.title} (${t.task_type})`).join(', ');
    const budgetInfo = budget?.[0] ? `Verfügbar: €${budget[0].allocated_budget - budget[0].spent_amount}` : 'Kein Budget definiert';

    const response = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: `Generiere einen ${timeframe_weeks}-Wochen Instandhaltungs-Roadmap für: ${buildingInfo}

Aktuelle Aufgaben: ${taskSummary}
Budget: ${budgetInfo}

Antworte im JSON-Format:
{
  "roadmap": [
    {
      "week": 1,
      "phase": "Phase Name",
      "tasks": ["Task 1", "Task 2"],
      "budget_estimate": 0,
      "risks": ["Risiko"]
    }
  ],
  "summary": "Kurze Zusammenfassung",
  "critical_path": ["Task 1 -> Task 2"],
  "resource_needs": "Ressourcen-Übersicht"
}`,
      systemPrompt: 'Du bist ein Gebäude-Manager mit Roadmap-Planungs-Expertise. Erstelle realistische, priorisierte Pläne.',
      userId: user.email,
      featureKey: 'roadmap_generator',
      maxTokens: 1024
    });

    let roadmap = {};
    try {
      const responseText = response.data?.response || response.data?.message || '{}';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        roadmap = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.error('Failed to parse roadmap:', parseErr);
    }

    return Response.json({
      success: true,
      building_id,
      timeframe_weeks,
      roadmap: roadmap.roadmap || [],
      summary: roadmap.summary,
      critical_path: roadmap.critical_path || [],
      resource_needs: roadmap.resource_needs,
      cost_eur: response.data?.cost_eur
    });
  } catch (error) {
    console.error('Roadmap Generator Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});