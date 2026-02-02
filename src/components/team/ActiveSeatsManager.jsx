/**
 * Active Seats Manager - Alle aktiven Seats anzeigen
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import {
  Shield, User, Eye, Pause, Trash2, Loader2, AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const seatTypeConfig = {
  hausmeister: {
    icon: Shield,
    label: 'Hausmeister',
    color: 'orange',
    description: 'Vollständiger Zugriff'
  },
  team_member: {
    icon: User,
    label: 'Team-Mitglied',
    color: 'blue',
    description: 'Eingeschränkter Zugriff'
  },
  customer_viewer: {
    icon: Eye,
    label: 'Auftraggeber',
    color: 'green',
    description: 'Nur Lesezugriff'
  },
  partner: {
    icon: User,
    label: 'Partner',
    color: 'purple',
    description: 'Partnerintegration'
  }
};

export default function ActiveSeatsManager() {
  const { org } = useAccess();
  const queryClient = useQueryClient();

  // Fetch active seats
  const { data: seats = [], isLoading } = useQuery({
    queryKey: ['activeSeats', org?.id],
    queryFn: () =>
      org?.id
        ? base44.entities.SeatAllocation.filter({
            org_id: org.id,
            status: 'active'
          })
        : Promise.resolve([]),
    enabled: !!org?.id,
  });

  // Suspend mutation
  const suspendMutation = useMutation({
    mutationFn: (seatId) =>
      base44.functions.invoke('updateSeatAllocation', {
        seatId,
        status: 'suspended'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSeats', org?.id] });
      toast.success('Seat suspendiert');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  // Revoke mutation
  const revokeMutation = useMutation({
    mutationFn: (seatId) =>
      base44.functions.invoke('revokeSeatAllocation', {
        seatId
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSeats', org?.id] });
      toast.success('Seat entzogen');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 text-center">
          <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        {Object.entries(seatTypeConfig).map(([key, config]) => {
          const count = seats.filter(s => s.seat_type === key).length;
          const Icon = config.icon;
          return (
            <Card key={key}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {config.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Seats List */}
      {seats.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-gray-500">
            Keine aktiven Seats
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              {seats.map((seat) => {
                const config = seatTypeConfig[seat.seat_type];
                const Icon = config?.icon || User;

                return (
                  <div
                    key={seat.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-gray-900">
                            {seat.user_id}
                          </p>
                          <Badge variant="outline">
                            {config?.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">
                          Zugewiesen:{' '}
                          {new Date(seat.assigned_at).toLocaleDateString('de-DE')}
                        </p>
                        {seat.notes && (
                          <p className="text-xs text-gray-600 mt-1">
                            {seat.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm('Seat suspendieren?')) {
                            suspendMutation.mutate(seat.id);
                          }
                        }}
                        disabled={suspendMutation.isPending}
                        title="Temporär deaktivieren"
                      >
                        <Pause className="h-4 w-4 text-amber-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm('Seat endgültig entzogen?')) {
                            revokeMutation.mutate(seat.id);
                          }
                        }}
                        disabled={revokeMutation.isPending}
                        title="Endgültig entzogen"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}