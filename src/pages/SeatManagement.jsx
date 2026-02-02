/**
 * Seat Management - Zentrale Verwaltung aller Team-Seats
 */

import { useState } from 'react';
import { useAccess } from '../components/hooks/useAccess';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Users, Settings, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ActiveSeatsManager from '../components/team/ActiveSeatsManager';
import SuspendedSeatsManager from '../components/team/SuspendedSeatsManager';
import SeatAuditLog from '../components/team/SeatAuditLog';
import InvitationsManager from '../components/invitations/InvitationsManager';
import QuickInviteButton from '../components/team/QuickInviteButton';

export default function SeatManagement() {
  const { org, isOwner, isAdmin } = useAccess();
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const canManageSeats = isOwner || isAdmin;

  if (!canManageSeats) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">
                    Zugriff verweigert
                  </h3>
                  <p className="text-sm text-red-800">
                    Nur Inhaber und Admins können die Seat-Verwaltung nutzen.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <FeatureGate requiredTier="starter" featureName="Seat-Verwaltung">
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="h-8 w-8 text-blue-600" />
              Seat-Verwaltung
            </h1>
            <p className="text-gray-600 mt-1">
              Verwalten Sie Team-Mitglieder, Auftraggeber und deren Zugriff
            </p>
          </div>
          <QuickInviteButton
            onTeamInvite={() => setInviteDialogOpen(true)}
            onCustomerInvite={() => setInviteDialogOpen(true)}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="active" className="space-y-4">
          <TabsList>
            <TabsTrigger value="active">Aktive Seats</TabsTrigger>
            <TabsTrigger value="invitations">Einladungen</TabsTrigger>
            <TabsTrigger value="audit">Audit-Log</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            <ActiveSeatsManager />
            <SuspendedSeatsManager />
          </TabsContent>

          <TabsContent value="invitations">
            <InvitationsManager />
          </TabsContent>

          <TabsContent value="audit">
            <SeatAuditLog />
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </FeatureGate>
  );
}