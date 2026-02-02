import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// In-memory store for rate limiting (in production use Redis)
const rateLimitStore = new Map();

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action = 'share' } = await req.json();

    // Limits per minute
    const limits = {
      share: 10,
      export: 5,
      delete: 20
    };

    const key = `${user.email}:${action}`;
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute

    if (!rateLimitStore.has(key)) {
      rateLimitStore.set(key, []);
    }

    const timestamps = rateLimitStore.get(key);
    const recentTimestamps = timestamps.filter(ts => now - ts < windowMs);

    if (recentTimestamps.length >= limits[action]) {
      return Response.json({
        allowed: false,
        reason: 'rate_limit_exceeded',
        retryAfter: Math.ceil((Math.min(...recentTimestamps) + windowMs - now) / 1000)
      }, { status: 429 });
    }

    recentTimestamps.push(now);
    rateLimitStore.set(key, recentTimestamps);

    // Cleanup old entries
    if (rateLimitStore.size > 1000) {
      for (const [k, v] of rateLimitStore.entries()) {
        const fresh = v.filter(ts => now - ts < windowMs);
        if (fresh.length === 0) {
          rateLimitStore.delete(k);
        } else {
          rateLimitStore.set(k, fresh);
        }
      }
    }

    return Response.json({
      allowed: true,
      remaining: limits[action] - recentTimestamps.length,
      resetAfter: Math.ceil((Math.max(...recentTimestamps) + windowMs - now) / 1000)
    });
  } catch (error) {
    console.error('Rate limit error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});