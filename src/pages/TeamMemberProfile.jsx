/**
 * Team Member Profile - Detailliertes Profil eines Team-Mitglieds
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../components/hooks/useAccess';
import { useSearchParams } from 'react-router-dom';
import {
  User, Mail, Phone, Briefcase, MapPin, Clock, CheckCircle,
  Award, TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import moment from 'moment';

export default function TeamMemberProfile() {
  const { org } = useAccess();
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('userId');

  // Hole User-Daten
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      if (!userId) return null;
      return base44.entities.User.get(userId).catch(() => null);
    },
    enabled: !!userId
  });

  // Hole Seat-Allocation
  const { data: seat } = useQuery({
    queryKey: ['userSeat', userId, org?.id],
    queryFn: async () => {
      if (!userId || !org?.id) return null;
      const seats = await base44.entities.SeatAllocation.filter({
        user_id: userId,
        org_id: org.id
      }).catch(() => []);
      return seats[0] || null;
    },
    enabled: !!userId && !!org?.id
  });

  // Hole Time Entries
  const { data: timeEntries = [] } = useQuery({
    queryKey: ['userTimeEntries', userId],
    queryFn: async () => {
      if (!userId) return [];
      const entries = await base44.entities.TimeEntry.filter({
        user_id: userId
      }).catch(() => []);
      
      // Letzte 30 Tage
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return entries.filter(e => new Date(e.entry_date) >= thirtyDaysAgo);
    },
    enabled: !!userId
  });

  // Hole abgeschlossene Tasks
  const { data: tasks = [] } = useQuery({
    queryKey: ['userTasks', userId],
    queryFn: async () => {
      if (!userId) return [];
      return base44.entities.MaintenanceTask.filter({
        completed_by: userId,
        status: 'completed'
      }).catch(() => []);
    },
    enabled: !!userId
  });

  if (userLoading) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Wird geladen...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6">
            <p className="text-red-900">Benutzer nicht gefunden</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalHours = timeEntries.reduce(
    (sum, e) => sum + (e.duration_minutes / 60),
    0
  );

  const seatTypeLabels = {
    hausmeister: 'Hausmeister',
    team_member: 'Team-Mitglied',
    customer_viewer: 'Auftraggeber',
    admin: 'Administrator',
    owner: 'Eigentümer'
  };

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <User className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{user.full_name}</h1>
              <p className="text-blue-100 mt-1">{user.position || 'Team-Mitglied'}</p>
              {seat && (
                <Badge className="mt-2 bg-white/20">
                  {seatTypeLabels[seat.seat_type] || seat.seat_type}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Kontaktinformationen */}
        <Card>
          <CardHeader>
            <CardTitle>Kontaktinformationen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gray-500" />
              <span className="text-sm">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{user.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                Dabei seit {moment(user.created_date).format('DD.MM.YYYY')}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Statistiken */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Leistung (30 Tage)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Arbeitsstunden</span>
                <span className="font-semibold">{totalHours.toFixed(1)}h</span>
              </div>
              <Progress value={Math.min((totalHours / 160) * 100, 100)} />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Abgeschlossene Tasks</span>
                <span className="font-semibold">{tasks.length}</span>
              </div>
              <Progress value={Math.min((tasks.length / 20) * 100, 100)} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fähigkeiten */}
      {user.skills && user.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Fähigkeiten & Qualifikationen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {user.skills.map((skill, idx) => (
                <Badge key={idx} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bio */}
      {user.bio && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Über {user.full_name.split(' ')[0]}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{user.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Letzte Aktivitäten */}
      <Card>
        <CardHeader>
          <CardTitle>Letzte Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              Noch keine abgeschlossenen Tasks
            </p>
          ) : (
            <div className="space-y-2">
              {tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50"
                >
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-gray-500">
                      {moment(task.completed_at).fromNow()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}