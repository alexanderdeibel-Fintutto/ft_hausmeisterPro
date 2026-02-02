/**
 * Expired Invitations Alert - Warnung vor ablaufenden Einladungen
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { AlertCircle, Clock, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function ExpiredInvitationsAlert() {
  const { org } = useAccess();

  const { data: expiredSoon, isLoading } = useQuery({
    queryKey: ['expiredInvitationsSoon', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];

      const invitations = await base44.entities.Invitation.filter({
        org_id: org.id,
        status: 'pending'
      }).catch(() => []);

      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      return invitations.filter(inv => {
        const expiresAt = new Date(inv.expires_at);
        return expiresAt > now && expiresAt < tomorrow;
      });
    },
    enabled: !!org?.id,
    refetchInterval: 60000 // Jede Minute aktualisieren
  });

  if (isLoading || !expiredSoon || expiredSoon.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardContent className="pt-6">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-amber-900">
              {expiredSoon.length} Einladung{expiredSoon.length !== 1 ? 'en' : ''} läuft bald ab
            </p>
            <p className="text-sm text-amber-800 mt-1">
              {expiredSoon.map(inv => inv.email).join(', ')}
            </p>
            <p className="text-xs text-amber-700 mt-2 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Läuft in weniger als 24 Stunden ab
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}