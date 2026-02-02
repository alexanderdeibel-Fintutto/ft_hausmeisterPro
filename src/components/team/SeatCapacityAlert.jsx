/**
 * Seat Capacity Alert - Warnung bei hoher Auslastung
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function SeatCapacityAlert() {
  const { org, limits } = useAccess();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['seatCapacityAlert', org?.id],
    queryFn: async () => {
      if (!org?.id || limits?.team_members === -1) return null;

      const seats = await base44.entities.SeatAllocation.filter({
        org_id: org.id,
        status: 'active'
      }).catch(() => []);

      const usage = seats.length;
      const capacity = limits?.team_members || 10;
      const percent = (usage / capacity) * 100;

      return { usage, capacity, percent };
    },
    enabled: !!org?.id && limits?.team_members !== -1,
    refetchInterval: 120000 // Alle 2 Minuten
  });

  if (isLoading || !stats || stats.percent < 80) {
    return null;
  }

  const severity = stats.percent >= 100 ? 'error' : 'warning';
  const bgColor = severity === 'error' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200';
  const textColor = severity === 'error' ? 'text-red-900' : 'text-amber-900';
  const iconColor = severity === 'error' ? 'text-red-600' : 'text-amber-600';

  return (
    <Card className={`border ${bgColor}`}>
      <CardContent className="pt-6">
        <div className="flex gap-3">
          <AlertCircle className={`h-5 w-5 ${iconColor} flex-shrink-0 mt-0.5`} />
          <div className="flex-1">
            <p className={`font-semibold ${textColor}`}>
              {severity === 'error'
                ? '⚠️ Seat-Kapazität überschritten!'
                : '⚠️ Seat-Kapazität zu 80% ausgelastet'}
            </p>
            <p className={`text-sm ${textColor} mt-1`}>
              {stats.usage} von {stats.capacity} Seats verwendet ({Math.round(stats.percent)}%)
            </p>
            {severity === 'error' && (
              <p className={`text-xs ${textColor} mt-2`}>
                Bitte upgarden oder zusätzliche Seats freigeben.
              </p>
            )}
            <div className="mt-3">
              <Link to={createPageUrl('TeamManagement')}>
                <Button size="sm" variant="outline">
                  Zur Team-Verwaltung
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}