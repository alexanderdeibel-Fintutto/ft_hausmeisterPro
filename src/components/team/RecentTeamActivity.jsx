/**
 * Recent Team Activity - Letzte Team-Aktivitäten
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Activity, UserPlus, UserMinus, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function RecentTeamActivity() {
  const { org } = useAccess();

  // Hole letzte Seat-Aktivitäten
  const { data: seatActivities = [] } = useQuery({
    queryKey: ['recentSeatActivities', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      const seats = await base44.entities.SeatAllocation.filter(
        { org_id: org.id },
        '-created_date',
        10
      ).catch(() => []);
      return seats;
    },
    enabled: !!org?.id
  });

  // Hole Einladungs-Aktivitäten
  const { data: inviteActivities = [] } = useQuery({
    queryKey: ['recentInviteActivities', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      const invites = await base44.entities.Invitation.filter(
        { org_id: org.id },
        '-created_date',
        10
      ).catch(() => []);
      return invites;
    },
    enabled: !!org?.id
  });

  // Kombiniere und sortiere Aktivitäten
  const activities = [
    ...seatActivities.map(seat => ({
      type: seat.status === 'revoked' ? 'seat_revoked' : 'seat_allocated',
      date: seat.created_date,
      data: seat
    })),
    ...inviteActivities.map(invite => ({
      type: invite.status === 'accepted' ? 'invite_accepted' : 'invite_sent',
      date: invite.created_date,
      data: invite
    }))
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'seat_allocated': return UserPlus;
      case 'seat_revoked': return UserMinus;
      case 'invite_sent': return Clock;
      case 'invite_accepted': return UserPlus;
      default: return Activity;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'seat_allocated': return 'text-green-600 bg-green-100';
      case 'seat_revoked': return 'text-red-600 bg-red-100';
      case 'invite_sent': return 'text-blue-600 bg-blue-100';
      case 'invite_accepted': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getActivityLabel = (type) => {
    switch (type) {
      case 'seat_allocated': return 'Seat zugewiesen';
      case 'seat_revoked': return 'Seat widerrufen';
      case 'invite_sent': return 'Einladung gesendet';
      case 'invite_accepted': return 'Einladung angenommen';
      default: return 'Aktivität';
    }
  };

  if (activities.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Letzte Aktivitäten
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activities.map((activity, idx) => {
            const Icon = getActivityIcon(activity.type);
            return (
              <div key={idx} className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {getActivityLabel(activity.type)}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {activity.data.email || 'Kein Details'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {format(new Date(activity.date), 'dd.MM.yyyy HH:mm', { locale: de })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}