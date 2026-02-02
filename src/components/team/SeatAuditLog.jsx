/**
 * Seat Audit Log - Änderungsverlauf
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { History, Loader2, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const eventConfig = {
  seat_created: {
    label: 'Seat erstellt',
    color: 'green',
    icon: '➕'
  },
  seat_suspended: {
    label: 'Seat suspendiert',
    color: 'amber',
    icon: '⏸️'
  },
  seat_revoked: {
    label: 'Seat entzogen',
    color: 'red',
    icon: '❌'
  },
  seat_reactivated: {
    label: 'Seat reaktiviert',
    color: 'blue',
    icon: '✅'
  },
  invitation_sent: {
    label: 'Einladung versendet',
    color: 'blue',
    icon: '📧'
  },
  invitation_accepted: {
    label: 'Einladung akzeptiert',
    color: 'green',
    icon: '✓'
  },
  invitation_revoked: {
    label: 'Einladung widerrufen',
    color: 'red',
    icon: '❌'
  }
};

export default function SeatAuditLog() {
  const { org } = useAccess();
  const [selectedEventType, setSelectedEventType] = useState('all');

  // Fetch all invitations and seats for audit
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['seatAuditLog', org?.id, selectedEventType],
    queryFn: async () => {
      if (!org?.id) return [];

      const [invitations, seats] = await Promise.all([
        base44.entities.Invitation.filter({
          org_id: org.id
        }).catch(() => []),
        base44.entities.SeatAllocation.filter({
          org_id: org.id
        }).catch(() => [])
      ]);

      // Erstelle Audit-Einträge
      const logs = [];

      // Invitations
      invitations.forEach((inv) => {
        if (inv.created_date) {
          logs.push({
            id: `inv-created-${inv.id}`,
            timestamp: inv.created_date,
            type: 'invitation_sent',
            email: inv.email,
            actor: inv.created_by || 'System',
            details: `Einladung als ${inv.metadata?.seatType || 'Mitglied'}`
          });
        }

        if (inv.status === 'accepted' && inv.accepted_at) {
          logs.push({
            id: `inv-accepted-${inv.id}`,
            timestamp: inv.accepted_at,
            type: 'invitation_accepted',
            email: inv.email,
            actor: inv.accepted_by || inv.email,
            details: 'Einladung angenommen'
          });
        }

        if (inv.status === 'revoked') {
          logs.push({
            id: `inv-revoked-${inv.id}`,
            timestamp: inv.created_date,
            type: 'invitation_revoked',
            email: inv.email,
            actor: 'Admin',
            details: 'Einladung widerrufen'
          });
        }
      });

      // Seats
      seats.forEach((seat) => {
        if (seat.created_date) {
          logs.push({
            id: `seat-created-${seat.id}`,
            timestamp: seat.created_date,
            type: 'seat_created',
            userId: seat.user_id,
            actor: seat.assigned_by || 'System',
            details: `Seat als ${seat.seat_type} erstellt`
          });
        }

        if (seat.status === 'suspended') {
          logs.push({
            id: `seat-suspended-${seat.id}`,
            timestamp: seat.updated_date,
            type: 'seat_suspended',
            userId: seat.user_id,
            actor: 'Admin',
            details: 'Seat suspendiert'
          });
        }

        if (seat.status === 'revoked' && seat.revoked_at) {
          logs.push({
            id: `seat-revoked-${seat.id}`,
            timestamp: seat.revoked_at,
            type: 'seat_revoked',
            userId: seat.user_id,
            actor: seat.revoked_by || 'Admin',
            details: 'Seat entzogen'
          });
        }
      });

      // Sortiere nach Timestamp
      return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },
    enabled: !!org?.id
  });

  const filteredLogs =
    selectedEventType === 'all'
      ? logs
      : logs.filter((log) => log.type === selectedEventType);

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
      {/* Filter */}
      <div className="flex gap-2">
        <Filter className="h-5 w-5 text-gray-400 mt-2.5" />
        <Select value={selectedEventType} onValueChange={setSelectedEventType}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Event-Typ filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Events</SelectItem>
            <SelectItem value="invitation_sent">Einladungen versendet</SelectItem>
            <SelectItem value="invitation_accepted">Einladungen akzeptiert</SelectItem>
            <SelectItem value="seat_created">Seats erstellt</SelectItem>
            <SelectItem value="seat_suspended">Seats suspendiert</SelectItem>
            <SelectItem value="seat_revoked">Seats entzogen</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Logs */}
      <Card>
        <CardContent className="pt-6">
          {filteredLogs.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              Keine Einträge gefunden
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((log) => {
                const config = eventConfig[log.type];
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 border rounded-lg"
                  >
                    <span className="text-2xl mt-1">{config?.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-gray-900">
                          {config?.label}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {log.email || log.userId}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{log.details}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(log.timestamp).toLocaleString('de-DE')} •{' '}
                        {log.actor}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}