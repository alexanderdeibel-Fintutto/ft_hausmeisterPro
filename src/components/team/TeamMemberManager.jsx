import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Plus, Trash2, UserCheck } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function TeamMemberManager({ teamId }) {
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('member');
  const queryClient = useQueryClient();

  const { data: members = [] } = useQuery({
    queryKey: ['teamMembers', teamId],
    queryFn: () => base44.entities.TeamMember.filter({ team_id: teamId })
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeamMember.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers', teamId] });
      setNewMemberEmail('');
      setNewMemberRole('member');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TeamMember.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teamMembers', teamId] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, role }) => base44.entities.TeamMember.update(id, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teamMembers', teamId] })
  });

  const handleAddMember = () => {
    if (!newMemberEmail.trim()) return;
    createMutation.mutate({
      team_id: teamId,
      user_email: newMemberEmail.toLowerCase(),
      role: newMemberRole,
      joined_at: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-gray-900">Teammitglieder ({members.length})</h3>
      </div>

      <div className="space-y-2">
        {members.map(member => (
          <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded border">
            <div className="flex-1">
              <p className="font-medium text-gray-900">{member.user_email}</p>
              <p className="text-xs text-gray-500 mt-1">
                {member.role === 'admin' ? '👨‍💼 Admin' : member.role === 'lead' ? '👥 Team-Leiter' : '👤 Mitglied'}
              </p>
            </div>
            <div className="flex gap-2">
              <Select value={member.role} onValueChange={(role) => updateMutation.mutate({ id: member.id, role })}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Mitglied</SelectItem>
                  <SelectItem value="lead">Leiter</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => deleteMutation.mutate(member.id)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2 p-3 bg-blue-50 rounded border border-blue-200">
        <label className="text-sm font-medium">Neues Mitglied hinzufügen</label>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="E-Mail-Adresse"
            value={newMemberEmail}
            onChange={(e) => setNewMemberEmail(e.target.value)}
          />
          <Select value={newMemberRole} onValueChange={setNewMemberRole}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="member">Mitglied</SelectItem>
              <SelectItem value="lead">Leiter</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleAddMember} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Hinzufügen
        </Button>
      </div>
    </div>
  );
}