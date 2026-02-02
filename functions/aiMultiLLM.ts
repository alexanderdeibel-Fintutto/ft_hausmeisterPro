import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { prompt, model, context, action = 'analysis', maxTokens } = await req.json();

    // Delegate to aiCoreService for unified tracking
    const response = await base44.functions.invoke('aiCoreService', {
      action,
      prompt,
      context: Array.isArray(context) ? context.join('\n') : context,
      model,
      maxTokens: maxTokens || 1024,
      userId: user.email,
      featureKey: action,
    });

    return Response.json(response.data);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});