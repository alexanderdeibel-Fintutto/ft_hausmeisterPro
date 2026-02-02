import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Plus, Trash2, Edit2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import TeamMemberManager from '../components/team/TeamMemberManager';

export default function Teams() {
  const [showForm, setShowForm] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', description: '' });
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: () => base44.entities.Team.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Team.create(data),
    onSuccess: (newTeamData) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setNewTeam({ name: '', description: '' });
      setShowForm(false);
      setSelectedTeam(newTeamData.id);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Team.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setSelectedTeam(null);
    }
  });

  const handleCreateTeam = () => {
    if (!newTeam.name.trim() || !user) return;
    createMutation.mutate({
      name: newTeam.name,
      description: newTeam.description,
      lead_id: user.id,
      organization_id: user.organization_id || 'default'
    });
  };

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Team-Verwaltung">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-8 h-8" />
              Teams
            </h1>
            <Button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-5 h-5 mr-2" />
              Neues Team
            </Button>
          </div>

          {showForm && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Team erstellen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Team-Name"
                  value={newTeam.name}
                  onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                />
                <Textarea
                  placeholder="Beschreibung"
                  value={newTeam.description}
                  onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                  className="min-h-24"
                />
                <div className="flex gap-2">
                  <Button onClick={handleCreateTeam} className="bg-green-600 hover:bg-green-700">
                    Erstellen
                  </Button>
                  <Button onClick={() => setShowForm(false)} variant="outline">
                    Abbrechen
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Teams List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Alle Teams ({teams.length})</h2>
              {teams.map(team => (
                <Card 
                  key={team.id}
                  className={`cursor-pointer transition ${selectedTeam === team.id ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => setSelectedTeam(team.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{team.name}</CardTitle>
                        {team.description && (
                          <CardDescription>{team.description}</CardDescription>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(team.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>

            {/* Team Details */}
            {selectedTeam && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Team-Details</h2>
                <TeamMemberManager teamId={selectedTeam} />
              </div>
            )}
          </div>
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}