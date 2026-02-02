/**
 * Team Members List - Alle aktiven Team-Mitglieder
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import {
  Mail, Phone, MapPin, Edit, Trash2,
  Loader2, Shield, User
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function TeamMembersList() {
  const { org, canInviteTeam } = useAccess();
  const queryClient = useQueryClient();

  // Fetch team members
  const { data: members = [], isLoading } = useQuery({
    queryKey: ['teamMembers', org?.id],
    queryFn: () =>
      org?.id
        ? base44.entities.SeatAllocation.filter({
            org_id: org.id,
            seat_type: { $in: ['team_member', 'hausmeister'] },
            status: 'active'
          })
        : Promise.resolve([]),
    enabled: !!org?.id,
  });

  // Fetch user details
  const { data: userMap = {} } = useQuery({
    queryKey: ['teamMemberDetails', members],
    queryFn: async () => {
      const map = {};
      for (const member of members) {
        try {
          const user = await base44.entities.User.get(member.user_id);
          map[member.user_id] = user;
        } catch (err) {
          console.error(`Failed to fetch user ${member.user_id}:`, err);
        }
      }
      return map;
    },
    enabled: members.length > 0,
  });

  // Remove member mutation
  const removeMutation = useMutation({
    mutationFn: (memberId) =>
      base44.entities.SeatAllocation.update(memberId, {
        status: 'revoked',
        revoked_at: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers', org?.id] });
      toast.success('Team-Mitglied entfernt');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const getRoleIcon = (type) => {
    return type === 'hausmeister' 
      ? <Shield className="h-4 w-4 text-orange-600" />
      : <User className="h-4 w-4 text-blue-600" />;
  };

  const getRoleLabel = (type) => {
    return type === 'hausmeister' ? 'Hausmeister' : 'Team-Mitglied';
  };

  if (isLoading) {
    return (
      <div className="p-6 text-center">
        <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team-Mitglieder ({members.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {members.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Noch keine Team-Mitglieder
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member) => {
              const user = userMap[member.user_id];

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-xs font-semibold">
                      {user?.full_name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">
                          {user?.full_name || 'Unbekannt'}
                        </p>
                        {getRoleIcon(member.seat_type)}
                        <span className="text-xs text-gray-500">
                          {getRoleLabel(member.seat_type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{user?.email}</p>
                    </div>
                  </div>
                  {canInviteTeam && (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4 text-gray-400" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (
                            confirm(
                              'Team-Mitglied wirklich entfernen?'
                            )
                          ) {
                            removeMutation.mutate(member.id);
                          }
                        }}
                        disabled={removeMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}