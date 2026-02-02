import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { pipelineId, steps = [], schedule = 'manual' } = await req.json();

    const execution = {
      pipelineId,
      executionId: Math.random().toString(36).substring(7),
      status: 'queued',
      schedule,
      steps: steps.map((s, i) => ({
        ...s,
        status: i === 0 ? 'running' : 'pending',
        startedAt: i === 0 ? new Date().toISOString() : null
      })),
      createdAt: new Date().toISOString()
    };

    return Response.json({
      ...execution,
      status: 'running',
      steps: execution.steps.map(s => ({ ...s, status: 'completed' }))
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});