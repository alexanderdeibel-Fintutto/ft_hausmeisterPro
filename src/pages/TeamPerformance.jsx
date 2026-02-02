/**
 * Team Performance - Team-Leistungsübersicht
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../components/hooks/useAccess';
import {
  TrendingUp, Users, Clock, CheckCircle, Activity, Award
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function TeamPerformance() {
  const { org, canManageTeam } = useAccess();

  // Hole Team-Mitglieder
  const { data: seats = [] } = useQuery({
    queryKey: ['activeSeats', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      return base44.entities.SeatAllocation.filter({
        org_id: org.id,
        status: 'active'
      }).catch(() => []);
    },
    enabled: !!org?.id
  });

  // Hole Time Entries der letzten 30 Tage
  const { data: timeEntries = [] } = useQuery({
    queryKey: ['teamTimeEntries', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const entries = await base44.entities.TimeEntry.filter({
        org_id: org.id
      }).catch(() => []);

      return entries.filter(e => 
        new Date(e.entry_date) >= thirtyDaysAgo
      );
    },
    enabled: !!org?.id
  });

  // Hole Tasks der letzten 30 Tage
  const { data: tasks = [] } = useQuery({
    queryKey: ['teamTasks', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      return base44.entities.MaintenanceTask.filter({
        org_id: org.id
      }).catch(() => []);
    },
    enabled: !!org?.id
  });

  // Berechne Statistiken
  const stats = {
    totalHours: timeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0),
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    activeTasks: tasks.filter(t => t.status === 'in_progress').length,
    avgHoursPerMember: 0,
    completionRate: 0
  };

  if (seats.length > 0) {
    stats.avgHoursPerMember = stats.totalHours / seats.length;
  }

  if (tasks.length > 0) {
    stats.completionRate = (stats.completedTasks / tasks.length) * 100;
  }

  // Top Performer (basierend auf geleisteten Stunden)
  const userPerformance = {};
  timeEntries.forEach(entry => {
    if (!userPerformance[entry.user_id]) {
      userPerformance[entry.user_id] = {
        hours: 0,
        tasks: 0
      };
    }
    userPerformance[entry.user_id].hours += entry.duration_minutes / 60;
  });

  tasks.filter(t => t.completed_by).forEach(task => {
    if (userPerformance[task.completed_by]) {
      userPerformance[task.completed_by].tasks++;
    }
  });

  const topPerformers = Object.entries(userPerformance)
    .sort((a, b) => b[1].hours - a[1].hours)
    .slice(0, 5);

  if (!canManageTeam) {
    return (
      <div className="p-6">
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <p className="text-amber-900">
              Nur Administratoren können die Team-Performance einsehen.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp className="h-8 w-8" />
          Team-Performance
        </h1>
        <p className="text-gray-600 mt-1">
          Leistungsübersicht der letzten 30 Tage
        </p>
      </div>

      {/* Haupt-Statistiken */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              <Users className="h-4 w-4 inline mr-1" />
              Aktive Mitglieder
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{seats.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              <Clock className="h-4 w-4 inline mr-1" />
              Gesamt-Stunden
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.totalHours.toFixed(1)}h</p>
            <p className="text-xs text-gray-500 mt-1">
              Ø {stats.avgHoursPerMember.toFixed(1)}h pro Mitglied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              <CheckCircle className="h-4 w-4 inline mr-1" />
              Erledigte Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.completedTasks}</p>
            <p className="text-xs text-gray-500 mt-1">
              von {tasks.length} gesamt
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              <Activity className="h-4 w-4 inline mr-1" />
              Erledigungsrate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.completionRate.toFixed(0)}%</p>
            <Progress value={stats.completionRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Top Performer */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Top Performer (Stunden)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topPerformers.length === 0 ? (
            <p className="text-gray-500">Noch keine Daten verfügbar</p>
          ) : (
            <div className="space-y-3">
              {topPerformers.map(([userId, data], idx) => (
                <div key={userId} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                    idx === 1 ? 'bg-gray-100 text-gray-700' :
                    idx === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-blue-50 text-blue-700'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">
                      User ID: {userId}
                    </p>
                    <p className="text-xs text-gray-500">
                      {data.hours.toFixed(1)}h • {data.tasks} Tasks
                    </p>
                  </div>
                  <div className="text-right">
                    <Progress 
                      value={(data.hours / stats.totalHours) * 100} 
                      className="w-24"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Aktuelle Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Aktive Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">In Bearbeitung</span>
              <span className="font-semibold">{stats.activeTasks}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Abgeschlossen</span>
              <span className="font-semibold text-green-600">{stats.completedTasks}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Offen</span>
              <span className="font-semibold text-orange-600">
                {tasks.filter(t => t.status === 'open').length}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}