/**
 * Team Activity Feed - Aktivitäts-Stream für Team-Ereignisse
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import {
  UserPlus, UserMinus, CheckCircle, Clock, Mail, Shield
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import moment from 'moment';

export default function TeamActivityFeed({ limit = 20 }) {
  const { org } = useAccess();

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['teamActivities', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];

      // Hole verschiedene Aktivitäten
      const [invitations, seats] = await Promise.all([
        base44.entities.Invitation.filter({ org_id: org.id })
          .catch(() => []),
        base44.entities.SeatAllocation.filter({ org_id: org.id })
          .catch(() => [])
      ]);

      const activities = [];

      // Einladungen
      invitations.forEach(inv => {
        activities.push({
          id: `inv-${inv.id}`,
          type: 'invitation_sent',
          timestamp: inv.created_date,
          data: {
            email: inv.email,
            status: inv.status,
            seatType: inv.metadata?.seatType
          }
        });

        if (inv.accepted_at) {
          activities.push({
            id: `inv-accept-${inv.id}`,
            type: 'invitation_accepted',
            timestamp: inv.accepted_at,
            data: {
              email: inv.email,
              seatType: inv.metadata?.seatType
            }
          });
        }
      });

      // Seat-Zuweisungen
      seats.forEach(seat => {
        activities.push({
          id: `seat-${seat.id}`,
          type: 'seat_assigned',
          timestamp: seat.assigned_at,
          data: {
            userId: seat.user_id,
            seatType: seat.seat_type,
            status: seat.status
          }
        });

        if (seat.revoked_at) {
          activities.push({
            id: `seat-revoke-${seat.id}`,
            type: 'seat_revoked',
            timestamp: seat.revoked_at,
            data: {
              userId: seat.user_id,
              seatType: seat.seat_type
            }
          });
        }
      });

      // Sortiere nach Zeitstempel
      return activities
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, limit);
    },
    enabled: !!org?.id,
    refetchInterval: 60000
  });

  const getActivityIcon = (type) => {
    switch (type) {
      case 'invitation_sent':
        return <Mail className="h-4 w-4" />;
      case 'invitation_accepted':
        return <CheckCircle className="h-4 w-4" />;
      case 'seat_assigned':
        return <UserPlus className="h-4 w-4" />;
      case 'seat_revoked':
        return <UserMinus className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'invitation_sent':
        return 'bg-blue-100 text-blue-600';
      case 'invitation_accepted':
        return 'bg-green-100 text-green-600';
      case 'seat_assigned':
        return 'bg-purple-100 text-purple-600';
      case 'seat_revoked':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getActivityText = (activity) => {
    switch (activity.type) {
      case 'invitation_sent':
        return `Einladung an ${activity.data.email} gesendet`;
      case 'invitation_accepted':
        return `${activity.data.email} hat die Einladung akzeptiert`;
      case 'seat_assigned':
        return `Neuer ${activity.data.seatType} zugewiesen`;
      case 'seat_revoked':
        return `Zugriff für ${activity.data.seatType} widerrufen`;
      default:
        return 'Aktivität';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Team-Aktivitäten</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">Wird geladen...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Team-Aktivitäten
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            Noch keine Aktivitäten
          </p>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getActivityColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {getActivityText(activity)}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {moment(activity.timestamp).fromNow()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}