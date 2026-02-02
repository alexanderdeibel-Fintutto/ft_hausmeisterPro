/**
 * Widget für Seats-Übersicht im Dashboard
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Users, Eye, TrendingUp, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function SeatsOverviewWidget() {
  const { org } = useAccess();

  const { data: seats = [] } = useQuery({
    queryKey: ['seats', org?.id],
    queryFn: () =>
      org?.id
        ? base44.entities.SeatAllocation.filter({
            org_id: org.id,
            status: 'active'
          })
        : Promise.resolve([]),
    enabled: !!org?.id,
  });

  const teamMembers = seats.filter(s => 
    s.seat_type === 'team_member' || s.seat_type === 'hausmeister'
  ).length;
  
  const customers = seats.filter(s => s.seat_type === 'customer_viewer').length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Team & Zugang</span>
          <Users className="h-5 w-5 text-blue-600" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Team Members */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Team-Mitglieder</p>
              <p className="text-2xl font-bold">{teamMembers}</p>
            </div>
            <Users className="h-8 w-8 text-blue-100" />
          </div>

          {/* Customers */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              <p className="text-sm text-gray-600">Auftraggeber</p>
              <p className="text-2xl font-bold">{customers}</p>
            </div>
            <Eye className="h-8 w-8 text-green-100" />
          </div>

          {/* Action Button */}
          <Link
            to={createPageUrl('TeamManagement')}
            className="mt-4 block"
          >
            <Button variant="outline" className="w-full">
              <TrendingUp className="h-4 w-4 mr-2" />
              Verwalten
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}