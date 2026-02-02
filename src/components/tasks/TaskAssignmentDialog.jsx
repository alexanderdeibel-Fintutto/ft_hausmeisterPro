import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { X, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskAssignmentDialog({ taskId, currentAssignee, onAssignmentChange, orgId }) {
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(currentAssignee || '');
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    loadTeamMembers();
  }, [orgId]);

  const loadTeamMembers = async () => {
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('id, email, full_name')
        .eq('org_id', orgId)
        .order('full_name');
      
      setTeamMembers(data || []);
    } catch (error) {
      console.error('Error loading team members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (userId) => {
    try {
      setAssigning(true);
      
      const { error } = await supabase
        .from('maintenance_tasks')
        .update({ assigned_to: userId })
        .eq('id', taskId);

      if (error) throw error;

      // Benachrichtigung erstellen
      await supabase
        .from('notification_logs')
        .insert({
          org_id: orgId,
          user_id: userId,
          notification_type: 'task_assigned',
          title: 'Neue Aufgabe zugewiesen',
          message: `Dir wurde eine neue Aufgabe zugewiesen`,
          related_entity_type: 'Task',
          related_entity_id: taskId,
          sent_via: 'in_app',
          delivery_status: 'sent'
        });

      setSelectedUserId(userId);
      toast.success('Aufgabe zugewiesen!');
      onAssignmentChange?.(userId);
    } catch (error) {
      console.error('Error assigning task:', error);
      toast.error('Fehler beim Zuweisen');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">Wird geladen...</div>;
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">Team Mitglieder</p>
      <div className="grid gap-2 max-h-64 overflow-y-auto">
        {teamMembers.map((member) => (
          <button
            key={member.id}
            onClick={() => handleAssign(member.id)}
            disabled={assigning}
            className={`flex items-center justify-between p-3 rounded-lg border-2 transition ${
              selectedUserId === member.id
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-left">
              <p className="font-medium text-sm text-gray-900">{member.full_name}</p>
              <p className="text-xs text-gray-500">{member.email}</p>
            </div>
            {selectedUserId === member.id && (
              <Check className="w-5 h-5 text-emerald-600" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}