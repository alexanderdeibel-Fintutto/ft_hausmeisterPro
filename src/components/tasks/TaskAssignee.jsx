import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Plus, Trash2, Users } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function TaskAssignee({ taskId, teamId }) {
  const [selectedMember, setSelectedMember] = useState('');
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: assignments = [] } = useQuery({
    queryKey: ['taskAssignments', taskId],
    queryFn: () => base44.entities.TaskAssignment.filter({ task_id: taskId })
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['teamMembers', teamId],
    queryFn: () => teamId ? base44.entities.TeamMember.filter({ team_id: teamId }) : Promise.resolve([])
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TaskAssignment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['taskAssignments', taskId] });
      setSelectedMember('');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TaskAssignment.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['taskAssignments', taskId] })
  });

  const handleAssign = () => {
    if (!selectedMember || !user) return;
    createMutation.mutate({
      task_id: taskId,
      assigned_to_email: selectedMember,
      assigned_by_email: user.email
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-green-600" />
        <h3 className="font-semibold text-gray-900">Zugewiesen an ({assignments.length})</h3>
      </div>

      <div className="space-y-2">
        {assignments.map(assignment => (
          <div key={assignment.id} className="flex items-center justify-between p-2 bg-green-50 rounded border border-green-200">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-900">{assignment.assigned_to_email}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => deleteMutation.mutate(assignment.id)}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        ))}
      </div>

      {teamMembers.length > 0 && (
        <div className="space-y-2 p-3 bg-green-50 rounded border border-green-200">
          <label className="text-sm font-medium">Zuweisen an</label>
          <Select value={selectedMember} onValueChange={setSelectedMember}>
            <SelectTrigger>
              <SelectValue placeholder="Mitglied wählen..." />
            </SelectTrigger>
            <SelectContent>
              {teamMembers.map(member => (
                <SelectItem key={member.id} value={member.user_email}>
                  {member.user_email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAssign} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Zuweisen
          </Button>
        </div>
      )}
    </div>
  );
}