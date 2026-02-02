/**
 * Invitation Stats Widget - Statistiken zu Einladungen
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Mail, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function InvitationStatsWidget() {
  const { org } = useAccess();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['invitationStats', org?.id],
    queryFn: async () => {
      if (!org?.id) return null;

      const invitations = await base44.entities.Invitation.filter({
        org_id: org.id
      }).catch(() => []);

      const stats = {
        total: invitations.length,
        pending: 0,
        accepted: 0,
        revoked: 0,
        expired: 0
      };

      invitations.forEach(inv => {
        stats[inv.status]++;
      });

      return stats;
    },
    enabled: !!org?.id,
    refetchInterval: 120000
  });

  if (isLoading || !stats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Einladungen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-gray-400">Wird geladen...</div>
        </CardContent>
      </Card>
    );
  }

  const statItems = [
    {
      label: 'Ausstehend',
      value: stats.pending,
      icon: Clock,
      color: 'orange'
    },
    {
      label: 'Akzeptiert',
      value: stats.accepted,
      icon: CheckCircle,
      color: 'green'
    },
    {
      label: 'Abgelehnt',
      value: stats.revoked + stats.expired,
      icon: XCircle,
      color: 'red'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Einladungen ({stats.total})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {statItems.map((item) => {
            const Icon = item.icon;
            const colorClass = {
              orange: 'text-orange-600 bg-orange-50',
              green: 'text-green-600 bg-green-50',
              red: 'text-red-600 bg-red-50'
            }[item.color];

            return (
              <div key={item.label} className={`p-3 rounded-lg ${colorClass}`}>
                <Icon className="h-5 w-5 mb-1" />
                <p className="text-xs font-medium opacity-75">{item.label}</p>
                <p className="text-2xl font-bold">{item.value}</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}