/**
 * Invitations Manager - Admin-Seite zur Verwaltung aller Einladungen
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import {
  Mail, Clock, CheckCircle2, XCircle, Trash2,
  Loader2, Copy, Send, Eye, Users, Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function InvitationsManager() {
  const { org, isOwner } = useAccess();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [copied, setCopied] = useState(null);

  if (!isOwner) {
    return (
      <div className="p-6 text-center text-red-600">
        Nur Inhaber können Einladungen verwalten.
      </div>
    );
  }

  // Alle Einladungen laden
  const { data: invitations = [], isLoading } = useQuery({
    queryKey: ['invitations', org?.id, statusFilter],
    queryFn: () =>
      org?.id
        ? base44.entities.Invitation.filter({
            org_id: org.id,
            ...(statusFilter !== 'all' && { status: statusFilter })
          })
        : Promise.resolve([]),
    enabled: !!org?.id,
  });

  // Revoke Mutation
  const revokeMutation = useMutation({
    mutationFn: (invitationId) =>
      base44.entities.Invitation.update(invitationId, {
        status: 'revoked'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations', org?.id] });
      toast.success('Einladung widerrufen');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  // Stats
  const stats = {
    pending: invitations.filter(i => i.status === 'pending').length,
    accepted: invitations.filter(i => i.status === 'accepted').length,
    expired: invitations.filter(i => i.status === 'expired').length,
    revoked: invitations.filter(i => i.status === 'revoked').length,
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getSeatTypeIcon = (type) => {
    return type === 'customer_viewer' 
      ? <Eye className="h-4 w-4 text-green-600" />
      : <Users className="h-4 w-4 text-blue-600" />;
  };

  const getSeatTypeLabel = (type) => {
    const labels = {
      hausmeister: 'Hausmeister',
      team_member: 'Team-Mitglied',
      customer_viewer: 'Auftraggeber',
      partner: 'Partner'
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        {[
          { key: 'pending', label: 'Ausstehend', icon: Clock, color: 'amber' },
          { key: 'accepted', label: 'Akzeptiert', icon: CheckCircle2, color: 'green' },
          { key: 'expired', label: 'Abgelaufen', icon: XCircle, color: 'gray' },
          { key: 'revoked', label: 'Widerrufen', icon: XCircle, color: 'red' },
        ].map(({ key, label, icon: Icon, color }) => (
          <Card key={key}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Icon className={`h-4 w-4 text-${color}-600`} />
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats[key]}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'pending', 'accepted', 'expired', 'revoked'].map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            <Filter className="h-4 w-4 mr-2" />
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Alle Einladungen ({invitations.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
            </div>
          ) : invitations.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Keine Einladungen gefunden
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold">E-Mail</th>
                    <th className="px-6 py-3 text-left font-semibold">Typ</th>
                    <th className="px-6 py-3 text-left font-semibold">Status</th>
                    <th className="px-6 py-3 text-left font-semibold">Code/Link</th>
                    <th className="px-6 py-3 text-left font-semibold">Gültig bis</th>
                    <th className="px-6 py-3 text-right font-semibold">Aktionen</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invitations.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">{inv.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-xs">
                          {getSeatTypeIcon(inv.metadata?.seatType)}
                          {getSeatTypeLabel(inv.metadata?.seatType)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                          inv.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                          inv.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          inv.status === 'expired' ? 'bg-gray-100 text-gray-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy(inv.code, `code-${inv.id}`)}
                            className="text-xs"
                          >
                            {copied === `code-${inv.id}` ? '✓' : inv.code.slice(0, 4) + '...'}
                          </Button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {inv.expires_at ? formatDate(inv.expires_at) : '∞'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {inv.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm('Einladung wirklich widerrufen?')) {
                                revokeMutation.mutate(inv.id);
                              }
                            }}
                            disabled={revokeMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}