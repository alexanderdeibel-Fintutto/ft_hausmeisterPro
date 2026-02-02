import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      function_name,
      duration_ms,
      status = 'success',
      operation_type = 'other',
      feature_key,
      tokens_used,
      cost_eur,
      memory_used_mb
    } = await req.json();

    // Create performance log
    const perfLog = await base44.asServiceRole.entities.PerformanceLog.create({
      function_name,
      duration_ms,
      user_email: user.email,
      status,
      memory_used_mb,
      operation_type,
      feature_key,
      tokens_used,
      cost_eur
    });

    // Alert if slow (>5s)
    if (duration_ms > 5000) {
      console.warn(`⚠️ SLOW FUNCTION: ${function_name} took ${duration_ms}ms`);
    }

    return Response.json({ success: true, perfLogId: perfLog.id });
  } catch (error) {
    console.error('Performance Tracker Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});