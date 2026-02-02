/**
 * Quick Team Stats - Schnelle Team-Übersicht
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Users, UserCheck, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function QuickTeamStats() {
  const { org } = useAccess();

  // Hole aktive Seats
  const { data: activeSeats = [] } = useQuery({
    queryKey: ['activeSeats', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      return base44.entities.SeatAllocation.filter({
        org_id: org.id,
        status: 'active'
      }).catch(() => []);
    },
    enabled: !!org?.id
  });

  // Hole ausstehende Einladungen
  const { data: pendingInvites = [] } = useQuery({
    queryKey: ['pendingInvites', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      return base44.entities.Invitation.filter({
        org_id: org.id,
        status: 'pending'
      }).catch(() => []);
    },
    enabled: !!org?.id
  });

  const stats = [
    {
      label: 'Aktive Mitglieder',
      value: activeSeats.length,
      icon: Users,
      color: 'text-blue-600 bg-blue-100'
    },
    {
      label: 'Hausmeister',
      value: activeSeats.filter(s => s.seat_type === 'hausmeister').length,
      icon: UserCheck,
      color: 'text-green-600 bg-green-100'
    },
    {
      label: 'Ausstehend',
      value: pendingInvites.length,
      icon: Clock,
      color: 'text-orange-600 bg-orange-100'
    },
    {
      label: 'Team-Mitglieder',
      value: activeSeats.filter(s => s.seat_type === 'team_member').length,
      icon: TrendingUp,
      color: 'text-purple-600 bg-purple-100'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card key={idx}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-600">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}