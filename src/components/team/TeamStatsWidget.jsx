/**
 * Team Stats Widget - Schneller Überblick für Dashboard
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Users, Eye, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function TeamStatsWidget() {
  const { org } = useAccess();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['teamStats', org?.id],
    queryFn: async () => {
      if (!org?.id) return null;

      const [teamMembers, customers] = await Promise.all([
        base44.entities.SeatAllocation.filter({
          org_id: org.id,
          seat_type: { $in: ['team_member', 'hausmeister'] },
          status: 'active'
        }).catch(() => []),
        base44.entities.SeatAllocation.filter({
          org_id: org.id,
          seat_type: 'customer_viewer',
          status: 'active'
        }).catch(() => [])
      ]);

      return {
        teamMembers: teamMembers.length || 0,
        customers: customers.length || 0
      };
    },
    enabled: !!org?.id
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 text-center">
          <Loader2 className="h-5 w-5 animate-spin mx-auto text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Link to={createPageUrl('TeamManagement')}>
        <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Team-Mitglieder
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.teamMembers || 0}</p>
          </CardContent>
        </Card>
      </Link>

      <Link to={createPageUrl('CustomersPage')}>
        <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Eye className="h-5 w-5 text-green-600" />
              Auftraggeber
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.customers || 0}</p>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}