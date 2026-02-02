import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { task_id, context } = await req.json();

    if (!task_id) {
      return Response.json({ error: 'task_id erforderlich' }, { status: 400 });
    }

    // Get task details
    const task = await base44.entities.Task.get(task_id);
    if (!task) {
      return Response.json({ error: 'Task nicht gefunden' }, { status: 404 });
    }

    // Check rate limit
    const { allowed } = await base44.functions.invoke('rateLimitMiddleware', {
      featureKey: 'risk_analyzer'
    });

    if (!allowed) {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Analyze risks via aiCoreService
    const analysisPrompt = `Analysiere diese Instandhaltungsaufgabe auf Risiken:
Titel: ${task.title}
Beschreibung: ${task.description}
Typ: ${task.task_type}
Priorität: ${task.priority}
${context ? `Zusätzlicher Kontext: ${context}` : ''}

Antworte im JSON-Format:
{
  "risk_level": "low|medium|high|critical",
  "main_risks": ["Risiko 1", "Risiko 2"],
  "safety_concerns": ["Sicherheitsbedenken"],
  "recommendations": ["Empfehlung 1", "Empfehlung 2"],
  "estimated_severity": 0-100,
  "requires_specialist": true|false
}`;

    const response = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: analysisPrompt,
      systemPrompt: 'Du bist ein Sicherheitsexperte für Facility Management. Analysiere Risiken systematisch.',
      userId: user.email,
      featureKey: 'risk_analyzer',
      maxTokens: 512
    });

    let riskAnalysis = {};
    try {
      const responseText = response.data?.response || response.data?.message || '{}';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        riskAnalysis = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.error('Failed to parse risk analysis:', parseErr);
    }

    return Response.json({
      success: true,
      task_id,
      analysis: riskAnalysis,
      cost_eur: response.data?.cost_eur,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Risk Analyzer Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});