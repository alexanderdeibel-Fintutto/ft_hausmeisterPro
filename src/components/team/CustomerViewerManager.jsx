/**
 * Customer Viewer Manager - Verwalte Auftraggeber-Zugriff
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Eye, Trash2, Plus, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function CustomerViewerManager() {
  const { org, canInviteCustomers } = useAccess();
  const queryClient = useQueryClient();
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    viewerName: ''
  });

  if (!canInviteCustomers) {
    return null;
  }

  // Fetch customer viewers
  const { data: viewers = [], isLoading } = useQuery({
    queryKey: ['customerViewers', org?.id],
    queryFn: () =>
      org?.id
        ? base44.entities.SeatAllocation.filter({
            org_id: org.id,
            seat_type: 'customer_viewer',
            status: 'active'
          })
        : Promise.resolve([]),
    enabled: !!org?.id,
  });

  // Invite mutation
  const inviteMutation = useMutation({
    mutationFn: async (data) => {
      const response = await base44.functions.invoke('inviteCustomer', {
        email: data.email,
        viewerName: data.viewerName,
        orgId: org.id
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerViewers', org?.id] });
      setFormData({ email: '', viewerName: '' });
      setShowInviteForm(false);
      toast.success('Auftraggeber eingeladen');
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
      queryClient.invalidateQueries({ queryKey: ['customerViewers', org?.id] });
      toast.success('Zugriff widerrufen');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-green-600" />
            Auftraggeber ({viewers.length})
          </span>
          <Button
            size="sm"
            onClick={() => setShowInviteForm(!showInviteForm)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Einladen
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Invite Form */}
        {showInviteForm && (
          <div className="p-4 border rounded-lg bg-gray-50 space-y-3">
            <div>
              <label className="text-sm font-medium">E-Mail</label>
              <Input
                type="email"
                placeholder="auftraggeber@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Name (optional)</label>
              <Input
                placeholder="z.B. Hausverwaltung Müller"
                value={formData.viewerName}
                onChange={(e) =>
                  setFormData({ ...formData, viewerName: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => inviteMutation.mutate(formData)}
                disabled={!formData.email || inviteMutation.isPending}
              >
                {inviteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Wird eingeladen...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-2" />
                    Einladen
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowInviteForm(false)}
              >
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {/* List */}
        {isLoading ? (
          <div className="text-center py-4">
            <Loader2 className="h-5 w-5 animate-spin mx-auto text-gray-400" />
          </div>
        ) : viewers.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            Keine Auftraggeber eingeladen
          </div>
        ) : (
          <div className="space-y-2">
            {viewers.map((viewer) => (
              <div
                key={viewer.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {viewer.notes || 'Auftraggeber'}
                  </p>
                  <p className="text-xs text-gray-500">
                    Seit {new Date(viewer.assigned_at).toLocaleDateString('de-DE')}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (confirm('Zugriff wirklich widerrufen?')) {
                      revokeMutation.mutate(viewer.id);
                    }
                  }}
                  disabled={revokeMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}