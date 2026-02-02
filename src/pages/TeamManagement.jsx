/**
 * Team Management - Verwalte Dein Team
 */

import { useState } from 'react';
import { useAccess } from '../components/hooks/useAccess';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, Plus, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import FeatureGate from '../components/hausmeister/FeatureGate';

import ActiveSeatsManager from '../components/team/ActiveSeatsManager';
import InvitationsManager from '../components/invitations/InvitationsManager';
import SeatAuditLog from '../components/team/SeatAuditLog';
import InviteDialog from '../components/invitations/InviteDialog';
import QuickInviteButton from '../components/team/QuickInviteButton';
import BatchInviteDialog from '../components/team/BatchInviteDialog';
import InvitationStatsWidget from '../components/team/InvitationStatsWidget';
import TeamActivityFeed from '../components/team/TeamActivityFeed';

export default function TeamManagement() {
  const { org, canInviteTeam, canManageTeam } = useAccess();
  const [showInviteDialog, setShowInviteDialog] = useState(false);

  if (!canManageTeam) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="h-6 w-6 text-amber-600 flex-shrink-0" />
              <p className="text-amber-900">
                Nur Administratoren können das Team verwalten.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <FeatureGate requiredTier="starter" featureName="Team-Verwaltung">
      <div className="space-y-6 p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="h-8 w-8" />
              Team-Verwaltung
            </h1>
            <p className="text-gray-600 mt-1">
              Verwalte Dein Team und Auftraggeber
            </p>
          </div>
          <QuickInviteButton
            onTeamInvite={() => setShowInviteDialog(true)}
            onCustomerInvite={() => setShowInviteDialog(true)}
          />
        </div>

        {/* Invite Dialog */}
        {showInviteDialog && (
          <InviteDialog
            isOpen={showInviteDialog}
            onClose={() => setShowInviteDialog(false)}
          />
        )}

        {/* Tabs */}
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto">
            <TabsTrigger value="active">Aktive Seats</TabsTrigger>
            <TabsTrigger value="invitations">Einladungen</TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            <FeatureGate requiredTier="starter" featureName="Seat-Verwaltung">
              <ActiveSeatsManager />
            </FeatureGate>
          </TabsContent>

          <TabsContent value="invitations" className="space-y-4">
            <FeatureGate requiredTier="pro" featureName="Batch-Einladungen">
              <InvitationsManager />
            </FeatureGate>
          </TabsContent>

          <TabsContent value="audit" className="space-y-4">
            <FeatureGate requiredTier="business" featureName="Audit Log">
              <SeatAuditLog />
            </FeatureGate>
          </TabsContent>

          <TabsContent value="chat" className="space-y-4">
            <TeamCollaboration />
          </TabsContent>
        </Tabs>
      </div>
    </FeatureGate>
  );
}