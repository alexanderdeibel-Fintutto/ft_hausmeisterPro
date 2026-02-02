/**
 * Onboarding-Widget für Einladungsfunktionen
 * Zeigt Tipps für Team & Kunden-Einladungen
 */

import { useState } from 'react';
import { useAccess } from '../hooks/useAccess';
import { Users, Eye, ChevronDown, Lightbulb, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function InvitationOnboardingWidget() {
  const { canInviteTeam, canInviteCustomers, limits } = useAccess();
  const [expanded, setExpanded] = useState(true);

  if (!canInviteTeam && !canInviteCustomers) {
    return null;
  }

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader
        className="cursor-pointer pb-3"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="h-5 w-5 text-blue-600" />
            Wachsen Sie Ihr Team
          </CardTitle>
          <ChevronDown
            className={`h-5 w-5 text-blue-600 transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4">
          {/* Team Members */}
          {canInviteTeam && (
            <div className="bg-white rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Team-Mitglieder einladen
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Laden Sie Kollegen ein und teilen Sie die Verwaltung Ihrer Objekte.
                  </p>
                  <p className="text-xs text-gray-500 mb-3">
                    Verfügbar: {limits?.team_members === -1 ? '∞' : limits?.team_members} Plätze
                  </p>
                  <Link to={createPageUrl('TeamManagement')}>
                    <Button size="sm" variant="outline" className="w-full">
                      <Users className="h-4 w-4 mr-2" />
                      Zum Team Management
                      <ArrowRight className="h-4 w-4 ml-auto" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Customers */}
          {canInviteCustomers && (
            <div className="bg-white rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Eye className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Auftraggeber einladen
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Geben Sie Ihren Vermietern Einblick in Ihre Arbeit – kostenlos!
                  </p>
                  <p className="text-xs text-gray-500 mb-3">
                    Auftraggeber sehen: Zeiterfassung, Aufgaben, Protokolle, Zählerstände
                  </p>
                  <Link to={createPageUrl('CustomersPage')}>
                    <Button size="sm" variant="outline" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      Zu den Auftraggeber
                      <ArrowRight className="h-4 w-4 ml-auto" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Tipps */}
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <p className="text-xs font-semibold text-blue-900 mb-2">
              💡 PRO-TIPPS
            </p>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>✓ Code/Link statt E-Mail: Schneller für Sofort-Einladungen</li>
              <li>✓ Persönliche Nachricht: Erhöht die Annahmequote</li>
              <li>✓ Objekte zuweisen: Auftraggeber sehen nur ihre Immobilien</li>
            </ul>
          </div>
        </CardContent>
      )}
    </Card>
  );
}