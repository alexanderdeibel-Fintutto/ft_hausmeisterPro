import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { AlertCircle } from 'lucide-react';

export function AIRateLimitDisplay() {
  const [remaining, setRemaining] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadRateLimit();
    const interval = setInterval(loadRateLimit, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  async function loadRateLimit() {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      if (!currentUser) return;

      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      const [logs, settings] = await Promise.all([
        base44.entities.AIUsageLog.filter?.({
          user_email: currentUser.email,
          created_date: { $gte: oneHourAgo.toISOString() }
        }).catch(() => []),
        base44.entities.AISettings.list()
      ]);

      const count = logs?.length || 0;
      const limit = settings?.[0]?.rate_limit_per_user_hour || 20;
      setRemaining(Math.max(0, limit - count));
    } catch (e) {
      console.error('Error loading rate limit:', e);
    }
  }

  if (remaining === null) return null;

  const isLow = remaining < 5;

  return (
    <div className={`text-xs flex items-center gap-1 ${isLow ? 'text-orange-600' : 'text-muted-foreground'}`}>
      {isLow && <AlertCircle className="w-3 h-3" />}
      {remaining} Anfragen übrig diese Stunde
    </div>
  );
}