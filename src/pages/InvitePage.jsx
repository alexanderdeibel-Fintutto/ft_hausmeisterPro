/**
 * Invite Page - Einladungen annehmen
 */

import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, AlertCircle, Loader2, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function InvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const token = searchParams.get('token');

  // Fetch invitation details
  const { data: invitation, isLoading, error } = useQuery({
    queryKey: ['invitation', token],
    queryFn: async () => {
      if (!token) return null;
      const response = await base44.functions.invoke('getInvitationDetails', {
        token
      });
      return response.data;
    },
    enabled: !!token,
    retry: false
  });

  // Accept invitation mutation
  const acceptMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('acceptInvitation', {
        token,
        code: code || undefined
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success('Einladung akzeptiert! Sie werden weitergeleitet...');
      setTimeout(() => {
        navigate(data.redirectUrl || '/');
      }, 2000);
    },
    onError: (err) => {
      toast.error(err.message || 'Fehler beim Akzeptieren der Einladung');
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
            <p className="text-gray-600">Einladung wird geladen...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="flex gap-3 mb-4">
              <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-900">Einladung ungültig</h3>
                <p className="text-sm text-red-700 mt-1">
                  Diese Einladung existiert nicht oder ist abgelaufen.
                </p>
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => navigate('/')}
            >
              Zur Startseite
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const seatTypeEmoji = {
    hausmeister: '🔧',
    team_member: '👥',
    customer_viewer: '👁️',
    partner: '🤝'
  }[invitation.seatType] || '👤';

  const seatTypeLabel = {
    hausmeister: 'Hausmeister',
    team_member: 'Team-Mitglied',
    customer_viewer: 'Auftraggeber',
    partner: 'Partner'
  }[invitation.seatType] || invitation.seatType;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full">
        {/* Header */}
        <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-xl">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <CheckCircle2 className="h-8 w-8" />
            Sie sind eingeladen!
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {/* Invitation Details */}
          <div className="bg-blue-50 rounded-lg p-4 space-y-3 border border-blue-200">
            <div className="text-center">
              <p className="text-4xl mb-2">{seatTypeEmoji}</p>
              <h2 className="text-xl font-bold text-gray-900">
                {seatTypeLabel}
              </h2>
            </div>

            {invitation.invitedBy && (
              <div className="text-center text-sm text-gray-600">
                <p>Einladung von:</p>
                <p className="font-semibold text-gray-900">
                  {invitation.invitedBy.name}
                </p>
              </div>
            )}

            {invitation.personalMessage && (
              <div className="bg-white rounded p-3 border-l-4 border-blue-600">
                <p className="text-sm text-gray-700 italic">
                  "{invitation.personalMessage}"
                </p>
              </div>
            )}

            {invitation.buildings && invitation.buildings.length > 0 && (
              <div className="text-sm">
                <p className="text-gray-600 mb-2">Objekte:</p>
                <div className="space-y-1">
                  {invitation.buildings.map((building) => (
                    <p key={building} className="text-gray-900 font-medium">
                      • {building}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Code Input (falls nötig) */}
          {!token && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Oder geben Sie Ihren Code ein:
              </label>
              <input
                type="text"
                placeholder="ABC123"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-2 border rounded-lg text-center text-lg tracking-widest font-bold"
                maxLength="6"
              />
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            <Button
              className="w-full py-6 text-lg"
              onClick={() => acceptMutation.mutate()}
              disabled={acceptMutation.isPending || (!token && !code)}
            >
              {acceptMutation.isPending ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Wird akzeptiert...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  Einladung annehmen
                </>
              )}
            </Button>

            <p className="text-center text-xs text-gray-500">
              Mit Akzeptieren stimmen Sie den Nutzungsbedingungen zu.
            </p>
          </div>

          {/* Expiry Info */}
          {invitation.expiresAt && (
            <div className="flex gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200 text-sm text-amber-800">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <p>
                Diese Einladung läuft am{' '}
                <strong>
                  {new Date(invitation.expiresAt).toLocaleDateString('de-DE')}
                </strong>{' '}
                ab.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}