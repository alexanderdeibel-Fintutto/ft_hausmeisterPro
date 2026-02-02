import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { feature, userId } = await req.json();

    const features = {
      'ai_multi_llm': { enabled: true, tier: 'enterprise' },
      'rag_pipeline': { enabled: true, tier: 'pro' },
      'etl_pipelines': { enabled: true, tier: 'enterprise' },
      'compliance_audit': { enabled: true, tier: 'enterprise' },
      'global_scaling': { enabled: true, tier: 'enterprise' }
    };

    const featureConfig = features[feature];
    if (!featureConfig) {
      return Response.json({ error: 'Unknown feature' }, { status: 404 });
    }

    return Response.json({
      feature,
      enabled: featureConfig.enabled,
      tier: featureConfig.tier,
      hasAccess: user.role === 'admin' || featureConfig.tier === 'pro'
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});