import { useState } from 'react';
import { useTeam } from '../components/hooks/useTeam';
import useAppAccess from '../components/hooks/useAppAccess';
import InviteDialog from '../components/InviteDialog';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Users, UserPlus, Mail, Phone, MoreVertical, Clock, Shield, Trash2, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TeamPage() {
  const { canInviteTeam, isHausmeister } = useAppAccess();
  const { members, pendingInvitations, loading, refresh, totalCount } = useTeam();
  const [showInvite, setShowInvite] = useState(false);

  const canAddMore = true; // Subscription limits später implementieren

  if (loading) {
    return <div className="p-6 text-center">Wird geladen...</div>;
  }

  return (
    <FeatureGate requiredTier="starter" featureName="Team-Verwaltung">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="h-7 w-7 text-blue-600" />
            Mein Team
          </h1>
          <p className="text-gray-500">
            {totalCount} Mitglieder
          </p>
        </div>

        {canInviteTeam && (
          <button
            onClick={() => setShowInvite(true)}
            disabled={!canAddMore}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
              canAddMore
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <UserPlus className="h-5 w-5" />
            Einladen
          </button>
        )}
      </div>



      {pendingInvitations.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
            Ausstehende Einladungen ({pendingInvitations.length})
          </h2>
          <div className="bg-amber-50 border border-amber-200 rounded-xl divide-y divide-amber-200">
            {pendingInvitations.map((inv) => (
              <div key={inv.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-amber-600" />
                  <div>
                    <p className="font-medium">{inv.email || 'Per Code/Link'}</p>
                    <p className="text-sm text-amber-600">
                      Eingeladen am {new Date(inv.created_at).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-red-600">
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {members.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50">
            <h2 className="font-semibold">Aktive Mitglieder ({members.length})</h2>
          </div>
          <div className="divide-y">
            {members.map((member) => (
              <div key={member.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {member.user?.avatar ? (
                    <img src={member.user.avatar} alt="" className="w-12 h-12 rounded-full" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-gray-500">
                        {member.user?.name?.charAt(0) || '?'}
                      </span>
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{member.user?.name}</p>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        {member.role}
                      </span>
                      <span>•</span>
                      {member.buildings.length > 0 && (
                        <>
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {member.buildings.length} Objekt(e)
                          </span>
                          <span>•</span>
                        </>
                      )}
                      <span>seit {new Date(member.joinedAt).toLocaleDateString('de-DE')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {member.user?.phone && (
                    <a href={`tel:${member.user.phone}`} className="p-2 text-gray-400 hover:text-blue-600">
                      <Phone className="h-5 w-5" />
                    </a>
                  )}
                  {member.user?.email && (
                    <a href={`mailto:${member.user.email}`} className="p-2 text-gray-400 hover:text-blue-600">
                      <Mail className="h-5 w-5" />
                    </a>
                  )}
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <MoreVertical className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Noch keine Team-Mitglieder</p>
          {canInviteTeam && canAddMore && (
            <button
              onClick={() => setShowInvite(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Ersten Kollegen einladen
            </button>
          )}
        </div>
      )}

        <InviteDialog
          open={showInvite}
          onOpenChange={setShowInvite}
          inviteType="team"
          onSuccess={() => refresh()}
        />
      </div>
    </FeatureGate>
  );
}