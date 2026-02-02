import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export default function ShareModal({ entityType, entityId, currentTeamId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [accessLevel, setAccessLevel] = useState('view');
  const queryClient = useQueryClient();

  const { data: teams = [] } = useQuery({
    queryKey: ['teamsForShare'],
    queryFn: () => base44.entities.Team.list()
  });

  const availableTeams = teams.filter(t => t.id !== currentTeamId);

  const { data: shares = [] } = useQuery({
    queryKey: ['shares', entityType, entityId],
    queryFn: () => base44.entities.CrossTeamShare.filter({ 
      shared_entity_type: entityType,
      shared_entity_id: entityId 
    })
  });

  const shareEntity = useMutation({
    mutationFn: async (toTeamId) => {
      const user = await base44.auth.me();
      return base44.entities.CrossTeamShare.create({
        shared_entity_type: entityType,
        shared_entity_id: entityId,
        from_team_id: currentTeamId,
        to_team_id: toTeamId,
        shared_by_email: user.email,
        access_level: accessLevel
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shares', entityType, entityId] });
      setSelectedTeam('');
      setAccessLevel('view');
    }
  });

  const unshare = useMutation({
    mutationFn: (shareId) => base44.entities.CrossTeamShare.delete(shareId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shares', entityType, entityId] });
    }
  });

  const handleShare = () => {
    if (selectedTeam) {
      shareEntity.mutate(selectedTeam);
    }
  };

  return (
    <div className="relative inline-block">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1"
      >
        <Share2 className="w-4 h-4" />
        Teilen {shares.length > 0 && `(${shares.length})`}
      </Button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <Card className="absolute top-full right-0 z-50 mt-2 w-80">
            <CardHeader>
              <CardTitle className="text-sm">Teilen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Team auswählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTeams.map(team => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={accessLevel} onValueChange={setAccessLevel}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="view">Lesen</SelectItem>
                    <SelectItem value="edit">Bearbeiten</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleShare}
                disabled={!selectedTeam || shareEntity.isPending}
                className="w-full"
                size="sm"
              >
                {shareEntity.isPending ? 'Wird geteilt...' : 'Teilen'}
              </Button>

              {shares.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Geteilt mit:</p>
                  <div className="space-y-1">
                    {shares.map(share => (
                      <div key={share.id} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
                        <span>{teams.find(t => t.id === share.to_team_id)?.name}</span>
                        <button
                          onClick={() => unshare.mutate(share.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          Entfernen
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}