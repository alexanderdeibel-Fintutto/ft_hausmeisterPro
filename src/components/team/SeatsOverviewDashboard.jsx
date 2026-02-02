/**
 * Seats Overview Dashboard - Auf einen Blick Überblick
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import {
  Users, AlertCircle, TrendingUp, Clock, CheckCircle,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function SeatsOverviewDashboard() {
  const { org, limits } = useAccess();

  // Fetch seat stats
  const { data: stats, isLoading } = useQuery({
    queryKey: ['seatStats', org?.id],
    queryFn: async () => {
      if (!org?.id) return null;

      const [active, suspended, invitations] = await Promise.all([
        base44.entities.SeatAllocation.filter({
          org_id: org.id,
          status: 'active'
        }),
        base44.entities.SeatAllocation.filter({
          org_id: org.id,
          status: 'suspended'
        }),
        base44.entities.Invitation.filter({
          org_id: org.id,
          status: 'pending'
        })
      ]);

      const activeByType = active.reduce((acc, s) => {
        acc[s.seat_type] = (acc[s.seat_type] || 0) + 1;
        return acc;
      }, {});

      return {
        activeCount: active.length,
        suspendedCount: suspended.length,
        pendingInvitations: invitations.length,
        activeByType
      };
    },
    enabled: !!org?.id
  });

  if (isLoading) {
    return (
      <div className="p-6 text-center">
        <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
      </div>
    );
  }

  const usage = stats?.activeCount || 0;
  const capacity = limits?.team_members || 10;
  const usagePercent = capacity === -1 ? 0 : (usage / capacity) * 100;

  const seatTypes = [
    { key: 'hausmeister', label: 'Hausmeister', icon: '🔧', color: 'blue' },
    { key: 'team_member', label: 'Team-Mitglied', icon: '👥', color: 'purple' },
    { key: 'customer_viewer', label: 'Auftraggeber', icon: '👁️', color: 'green' },
    { key: 'partner', label: 'Partner', icon: '🤝', color: 'amber' },
  ];

  return (
    <div className="space-y-4">
      {/* Hauptstats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              Aktive Seats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{usage}</p>
            <p className="text-xs text-gray-500 mt-1">
              {capacity === -1 ? 'Unbegrenzt' : `von ${capacity}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              Ausstehend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.pendingInvitations || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Einladungen</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              Suspendiert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.suspendedCount || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Seats</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              Auslastung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {capacity === -1 ? '∞' : `${Math.round(usagePercent)}%`}
            </p>
            <p className="text-xs text-gray-500 mt-1">der Kapazität</p>
          </CardContent>
        </Card>
      </div>

      {/* Nutzungsbalken */}
      {capacity !== -1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Seat-Auslastung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={usagePercent} className="h-2" />
            <p className="text-xs text-gray-500">
              {usage} von {capacity} Seats verwendet
              {usagePercent >= 80 && (
                <span className="text-amber-600 font-semibold ml-2">
                  ⚠️ 80% Kapazität erreicht
                </span>
              )}
              {usagePercent >= 100 && (
                <span className="text-red-600 font-semibold ml-2">
                  ⚠️ Kapazität überschritten!
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Nach Typ */}
      {stats?.activeByType && Object.keys(stats.activeByType).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Nach Typ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
              {seatTypes.map(({ key, label, icon }) => (
                <div
                  key={key}
                  className="p-3 rounded-lg bg-gray-50 border"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{icon}</span>
                    <div>
                      <p className="text-xs text-gray-600">{label}</p>
                      <p className="text-lg font-bold">
                        {stats.activeByType[key] || 0}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}