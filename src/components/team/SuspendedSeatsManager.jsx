/**
 * Suspended Seats Manager - Verwalte suspendierte Seats
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Unlock, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function SuspendedSeatsManager() {
  const { org, isOwner, isAdmin } = useAccess();
  const queryClient = useQueryClient();

  const canManage = isOwner || isAdmin;

  // Fetch suspended seats
  const { data: seats = [], isLoading } = useQuery({
    queryKey: ['suspendedSeats', org?.id],
    queryFn: () =>
      org?.id
        ? base44.entities.SeatAllocation.filter({
            org_id: org.id,
            status: 'suspended'
          })
        : Promise.resolve([]),
    enabled: !!org?.id && canManage,
  });

  // Restore seat mutation
  const restoreMutation = useMutation({
    mutationFn: (seatId) =>
      base44.entities.SeatAllocation.update(seatId, {
        status: 'active'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suspendedSeats', org?.id] });
      queryClient.invalidateQueries({ queryKey: ['activeSeats', org?.id] });
      toast.success('Seat wiederhergestellt');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  // Revoke mutation
  const revokeMutation = useMutation({
    mutationFn: (seatId) =>
      base44.entities.SeatAllocation.update(seatId, {
        status: 'revoked',
        revoked_at: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suspendedSeats', org?.id] });
      toast.success('Seat widerrufen');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  if (!canManage) {
    return null;
  }

  if (seats.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          Suspendierte Seats ({seats.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-amber-100">
              <tr>
                <th className="px-6 py-3 text-left font-semibold">Benutzer</th>
                <th className="px-6 py-3 text-left font-semibold">Grund</th>
                <th className="px-6 py-3 text-right font-semibold">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {seats.map((seat) => (
                <tr key={seat.id} className="hover:bg-amber-100">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">
                      User ID: {seat.user_id}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm text-amber-700">
                    {seat.notes || 'Kein Grund angegeben'}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (confirm('Seat wirklich wiederherstellen?')) {
                          restoreMutation.mutate(seat.id);
                        }
                      }}
                      disabled={restoreMutation.isPending}
                    >
                      <Unlock className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (confirm('Seat wirklich widerrufen?')) {
                          revokeMutation.mutate(seat.id);
                        }
                      }}
                      disabled={revokeMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}