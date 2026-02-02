import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Helper function to check rate limits
export async function checkRateLimit(base44, userEmail, featureKey = 'default') {
  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Get settings
    const settings = (await base44.entities.AISettings.list())?.[0] || {};
    const hourlyLimit = settings.rate_limit_per_user_hour || 20;
    const dailyLimit = settings.rate_limit_per_user_day || 100;

    // Check feature-specific override
    let featureLimit = hourlyLimit;
    if (featureKey && featureKey !== 'default') {
      const feature = await base44.entities.AIFeatureConfig.filter({
        feature_key: featureKey
      });
      if (feature?.[0]?.rate_limit_override) {
        featureLimit = feature[0].rate_limit_override;
      }
    }

    // Count requests
    const hourlyRequests = await base44.entities.AIUsageLog.filter({
      user_email: userEmail,
      created_date: { $gte: oneHourAgo.toISOString() }
    });

    const dailyRequests = await base44.entities.AIUsageLog.filter({
      user_email: userEmail,
      created_date: { $gte: oneDayAgo.toISOString() }
    });

    const hourlyCount = hourlyRequests?.length || 0;
    const dailyCount = dailyRequests?.length || 0;

    // Check if exceeded
    if (hourlyCount >= featureLimit) {
      return {
        allowed: false,
        reason: 'hourly_limit_exceeded',
        limit: featureLimit,
        current: hourlyCount,
        resetAt: new Date(oneHourAgo.getTime() + 60 * 60 * 1000).toISOString()
      };
    }

    if (dailyCount >= dailyLimit) {
      return {
        allowed: false,
        reason: 'daily_limit_exceeded',
        limit: dailyLimit,
        current: dailyCount,
        resetAt: new Date(oneDayAgo.getTime() + 24 * 60 * 60 * 1000).toISOString()
      };
    }

    return {
      allowed: true,
      hourlyRemaining: featureLimit - hourlyCount,
      dailyRemaining: dailyLimit - dailyCount
    };
  } catch (error) {
    console.error('Rate Limit Check Error:', error);
    // Default to allow on error to not break service
    return { allowed: true, error: error.message };
  }
}

// Rate limit check endpoint
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { featureKey } = await req.json();
    const result = await checkRateLimit(base44, user.email, featureKey);

    if (!result.allowed) {
      return Response.json(result, { status: 429 });
    }

    return Response.json(result);
  } catch (error) {
    console.error('Rate Limit Middleware Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});