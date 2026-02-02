/**
 * Team Capacity Planner - Kapazitätsplanung für Teams
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Users, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export default function TeamCapacityPlanner() {
  const { org, limits } = useAccess();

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

  const seatStats = {
    hausmeister: activeSeats.filter(s => s.seat_type === 'hausmeister').length,
    team_member: activeSeats.filter(s => s.seat_type === 'team_member').length,
    customer_viewer: activeSeats.filter(s => s.seat_type === 'customer_viewer').length
  };

  const totalUsed = seatStats.hausmeister + seatStats.team_member + seatStats.customer_viewer;
  const totalWithPending = totalUsed + pendingInvites.length;
  const maxSeats = limits.maxTeamMembers + limits.maxCustomers;
  const usagePercent = (totalUsed / maxSeats) * 100;
  const projectedPercent = (totalWithPending / maxSeats) * 100;

  const getStatusColor = () => {
    if (usagePercent >= 90) return 'text-red-600';
    if (usagePercent >= 75) return 'text-orange-600';
    return 'text-green-600';
  };

  const getStatusIcon = () => {
    if (usagePercent >= 90) return AlertTriangle;
    if (usagePercent >= 75) return TrendingUp;
    return CheckCircle;
  };

  const StatusIcon = getStatusIcon();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Kapazitätsplanung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Gesamt-Übersicht */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <StatusIcon className={`h-5 w-5 ${getStatusColor()}`} />
              <span className="text-sm font-medium">
                {totalUsed} von {maxSeats} Seats belegt
              </span>
            </div>
            <Badge variant={usagePercent >= 90 ? 'destructive' : 'secondary'}>
              {usagePercent.toFixed(0)}%
            </Badge>
          </div>
          <Progress value={usagePercent} className="h-2" />
          
          {pendingInvites.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-gray-500">
                +{pendingInvites.length} ausstehende Einladungen (
                {projectedPercent.toFixed(0)}% nach Annahme)
              </p>
              <Progress 
                value={projectedPercent} 
                className="h-1 mt-1 opacity-50" 
              />
            </div>
          )}
        </div>

        {/* Aufschlüsselung nach Typ */}
        <div className="space-y-2 pt-2 border-t">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Hausmeister</span>
            <span className="font-medium">
              {seatStats.hausmeister} / {limits.maxTeamMembers}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Team-Mitglieder</span>
            <span className="font-medium">
              {seatStats.team_member} / {limits.maxTeamMembers}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Auftraggeber</span>
            <span className="font-medium">
              {seatStats.customer_viewer} / {limits.maxCustomers}
            </span>
          </div>
        </div>

        {/* Warnung bei hoher Auslastung */}
        {usagePercent >= 90 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-xs text-red-800">
              <AlertTriangle className="h-3 w-3 inline mr-1" />
              Kapazität fast erreicht! Erwägen Sie ein Upgrade.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}