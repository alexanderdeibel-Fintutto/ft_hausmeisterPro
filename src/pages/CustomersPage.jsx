/**
 * Customers Page - Auftraggeber verwalten
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../components/hooks/useAccess';
import FeatureGate from '../components/hausmeister/FeatureGate';
import {
  Eye, Plus, Trash2, Mail, Clock, Loader2, AlertCircle, CheckCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function CustomersPage() {
  const { org, canInviteCustomers } = useAccess();
  const queryClient = useQueryClient();
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    viewerName: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  if (!canInviteCustomers) {
    return (
      <div className="p-6">
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="h-6 w-6 text-amber-600 flex-shrink-0" />
              <p className="text-amber-900">
                Keine Berechtigung, Auftraggeber zu verwalten.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch active customers
  const { data: activeCustomers = [], isLoading: loadingActive } = useQuery({
    queryKey: ['activeCustomers', org?.id],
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

  // Fetch pending invitations
  const { data: pendingInvitations = [], isLoading: loadingPending } = useQuery({
    queryKey: ['customerInvitations', org?.id],
    queryFn: () =>
      org?.id
        ? base44.entities.Invitation.filter({
            org_id: org.id,
            status: 'pending',
            'metadata.seatType': 'customer_viewer'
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
      queryClient.invalidateQueries({ queryKey: ['customerInvitations', org?.id] });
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
    mutationFn: (invitationId) =>
      base44.asServiceRole.entities.Invitation.update(invitationId, {
        status: 'revoked'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerInvitations', org?.id] });
      toast.success('Einladung widerrufen');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  // Remove customer mutation
  const removeCustomerMutation = useMutation({
    mutationFn: (seatId) =>
      base44.asServiceRole.entities.SeatAllocation.update(seatId, {
        status: 'revoked',
        revoked_at: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeCustomers', org?.id] });
      toast.success('Zugriff widerrufen');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const filteredActive = activeCustomers.filter(c =>
    c.notes?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPending = pendingInvitations.filter(i =>
    i.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <FeatureGate requiredTier="pro" featureName="Auftraggeber-Verwaltung">
      <div className="space-y-6 p-6 max-w-5xl mx-auto">
        <div>
        <h1 className="text-3xl font-bold text-gray-900">Auftraggeber</h1>
        <p className="text-gray-600 mt-1">
          Verwalte den Zugriff von Auftraggebern auf deine Projekte
        </p>
      </div>

      {/* Search & Add */}
      <div className="flex gap-3">
        <Input
          placeholder="Nach Auftraggeber suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Button
          onClick={() => setShowInviteForm(!showInviteForm)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Einladen
        </Button>
      </div>

      {/* Invite Form */}
      {showInviteForm && (
        <Card>
          <CardHeader>
            <CardTitle>Neuer Auftraggeber</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">E-Mail *</label>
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
                variant="outline"
                onClick={() => setShowInviteForm(false)}
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger className="gap-2">
            <CheckCircle className="h-4 w-4" />
            Aktiv ({activeCustomers.length})
          </TabsTrigger>
          <TabsTrigger className="gap-2">
            <Clock className="h-4 w-4" />
            Ausstehend ({pendingInvitations.length})
          </TabsTrigger>
        </TabsList>

        {/* Active Customers */}
        <TabsContent value="active" className="space-y-4">
          {loadingActive ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Loader2 className="h-5 w-5 animate-spin mx-auto" />
              </CardContent>
            </Card>
          ) : filteredActive.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Keine aktiven Auftraggeber
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredActive.map((customer) => (
                <Card key={customer.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Eye className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {customer.notes || 'Auftraggeber'}
                          </p>
                          <p className="text-sm text-gray-500">
                            Seit{' '}
                            {new Date(customer.assigned_at).toLocaleDateString(
                              'de-DE'
                            )}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (
                            confirm(
                              'Zugriff wirklich widerrufen?'
                            )
                          ) {
                            removeCustomerMutation.mutate(customer.id);
                          }
                        }}
                        disabled={removeCustomerMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Pending Invitations */}
        <TabsContent value="pending" className="space-y-4">
          {loadingPending ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Loader2 className="h-5 w-5 animate-spin mx-auto" />
              </CardContent>
            </Card>
          ) : filteredPending.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Keine ausstehenden Einladungen
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredPending.map((invitation) => (
                <Card key={invitation.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Clock className="h-5 w-5 text-amber-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {invitation.email}
                          </p>
                          <p className="text-sm text-gray-500">
                            Code: <span className="font-mono font-semibold">{invitation.code}</span>
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Läuft ab:{' '}
                            {new Date(
                              invitation.expires_at
                            ).toLocaleDateString('de-DE')}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm('Einladung wirklich widerrufen?')) {
                            revokeMutation.mutate(invitation.id);
                          }
                        }}
                        disabled={revokeMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
      </div>
    </FeatureGate>
  );
}