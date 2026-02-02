import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MeetingScheduler({ teamId, teamMembers }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduled_date: '',
    duration_minutes: 60,
    location: ''
  });

  const queryClient = useQueryClient();

  const { data: meetings = [] } = useQuery({
    queryKey: ['teamMeetings', teamId],
    queryFn: () => base44.entities.TeamMeeting.filter({ team_id: teamId })
  });

  const createMeeting = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      return base44.entities.TeamMeeting.create({
        ...data,
        team_id: teamId,
        organizer_email: user.email,
        attendees: teamMembers.map(m => m.user_email)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMeetings', teamId] });
      setFormData({ title: '', description: '', scheduled_date: '', duration_minutes: 60, location: '' });
      setIsOpen(false);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.title && formData.scheduled_date) {
      createMeeting.mutate(formData);
    }
  };

  const upcomingMeetings = meetings
    .filter(m => new Date(m.scheduled_date) > new Date())
    .sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date))
    .slice(0, 3);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Team-Meetings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isOpen ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              placeholder="Meeting-Titel"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <Textarea
              placeholder="Beschreibung"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Input
              type="datetime-local"
              value={formData.scheduled_date}
              onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
              required
            />
            <Input
              placeholder="Ort oder Video-Link"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
            <select
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border rounded-md text-sm"
            >
              <option value={30}>30 Minuten</option>
              <option value={60}>1 Stunde</option>
              <option value={90}>1.5 Stunden</option>
              <option value={120}>2 Stunden</option>
            </select>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={createMeeting.isPending}>
                {createMeeting.isPending ? 'Wird erstellt...' : 'Meeting planen'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Abbrechen
              </Button>
            </div>
          </form>
        ) : (
          <>
            <Button onClick={() => setIsOpen(true)} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Neues Meeting planen
            </Button>

            {upcomingMeetings.length > 0 ? (
              <div className="space-y-2">
                {upcomingMeetings.map(meeting => (
                  <div key={meeting.id} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="font-medium text-sm text-gray-900">{meeting.title}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {format(new Date(meeting.scheduled_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                    </p>
                    {meeting.location && (
                      <p className="text-xs text-gray-600">{meeting.location}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">Keine anstehenden Meetings</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}