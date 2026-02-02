import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Users, CheckCircle, AlertCircle, Clock, User, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { de } from 'date-fns/locale';
import { createPageUrl } from '../utils';
import { useNavigate } from 'react-router-dom';
import TeamChat from '../components/team/TeamChat';
import TeamDocuments from '../components/team/TeamDocuments';
import TeamAnalytics from '../components/team/TeamAnalytics';
import LayoutCustomizer from '../components/team/LayoutCustomizer';
import MeetingScheduler from '../components/team/MeetingScheduler';

export default function TeamDashboard() {
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [layout, setLayout] = useState(null);

  useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: teams = [] } = useQuery({
    queryKey: ['userTeams'],
    queryFn: () => base44.entities.Team.list()
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['teamMembers', selectedTeam],
    queryFn: () => selectedTeam ? base44.entities.TeamMember.filter({ team_id: selectedTeam }) : Promise.resolve([]),
    enabled: !!selectedTeam
  });

  const { data: teamTasks = [] } = useQuery({
    queryKey: ['teamTasks', selectedTeam],
    queryFn: async () => {
      if (!selectedTeam) return [];
      const memberEmails = teamMembers.map(m => m.user_email);
      const assignments = await base44.entities.TaskAssignment.list();
      const filteredAssignments = assignments.filter(a => memberEmails.includes(a.assigned_to_email));
      
      const taskIds = [...new Set(filteredAssignments.map(a => a.task_id))];
      if (taskIds.length === 0) return [];
      
      const allTasks = await base44.entities.Task.list();
      return allTasks.filter(t => taskIds.includes(t.id));
    },
    enabled: !!selectedTeam && teamMembers.length > 0
  });

  const { data: teamEvents = [] } = useQuery({
    queryKey: ['teamCalendarEvents', selectedTeam, currentDate],
    queryFn: async () => {
      if (!selectedTeam) return [];
      try {
        const response = await base44.functions.invoke('getGoogleCalendarEvents', {
          startDate: startOfMonth(currentDate).toISOString(),
          endDate: endOfMonth(currentDate).toISOString()
        });
        return response.data?.events || [];
      } catch {
        return [];
      }
    },
    enabled: !!selectedTeam
  });

  const { data: teamAssignments = [] } = useQuery({
    queryKey: ['teamAssignments', selectedTeam],
    queryFn: () => selectedTeam ? 
      base44.entities.TaskAssignment.filter({ assigned_by_email: user?.email }) :
      Promise.resolve([]),
    enabled: !!selectedTeam && !!user
  });

  const { data: dashboardLayout } = useQuery({
    queryKey: ['dashboardLayout', selectedTeam],
    queryFn: () => selectedTeam ? 
      base44.entities.DashboardLayout.filter({ team_id: selectedTeam }).then(items => items[0]) :
      Promise.resolve(null),
    enabled: !!selectedTeam
  });

  useEffect(() => {
    setLayout(dashboardLayout);
  }, [dashboardLayout]);

  const userTeamRole = selectedTeam && teamMembers.find(m => m.user_email === user?.email)?.role;

  if (!user) return null;

  const activeTeam = teams.find(t => t.id === selectedTeam);
  const tasksByStatus = {
    todo: teamTasks.filter(t => t.status === 'todo').length,
    in_progress: teamTasks.filter(t => t.status === 'in_progress').length,
    done: teamTasks.filter(t => t.status === 'done').length
  };

  const tasksByAssignee = teamMembers.map(member => ({
    email: member.user_email,
    count: teamTasks.filter(t => {
      const assignment = teamAssignments.find(a => a.task_id === t.id && a.assigned_to_email === member.user_email);
      return !!assignment;
    }).length
  }));

  return (
    <AuthGuard>
      <FeatureGate requiredTier="pro" featureName="Team Dashboard">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Users className="w-8 h-8" />
              Team Dashboard
            </h1>
            <Select value={selectedTeam || ''} onValueChange={setSelectedTeam}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Team auswählen..." />
              </SelectTrigger>
              <SelectContent>
                {teams.map(team => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedTeam && (
            <div className="space-y-6">
              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Gesamt-Tasks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{teamTasks.length}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">In Bearbeitung</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600">{tasksByStatus.in_progress}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Abgeschlossen</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">{tasksByStatus.done}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Teamgröße</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-purple-600">{teamMembers.length}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Team Members & Tasks */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Team Members */}
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Teammitglieder
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {teamMembers.map(member => {
                        const memberTasks = tasksByAssignee.find(t => t.email === member.user_email);
                        return (
                          <div key={member.id} className="p-3 bg-gray-50 rounded-lg border">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="font-medium text-sm text-gray-900">{member.user_email}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {member.role === 'admin' ? '👨‍💼 Admin' : member.role === 'lead' ? '👥 Leiter' : '👤 Mitglied'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-blue-600">{memberTasks?.count || 0}</p>
                                <p className="text-xs text-gray-500">Tasks</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Task Overview */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Task-Status Übersicht
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-yellow-600" />
                          <span className="font-medium text-gray-900">Zu erledigen</span>
                        </div>
                        <span className="text-2xl font-bold text-yellow-600">{tasksByStatus.todo}</span>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-blue-600" />
                          <span className="font-medium text-gray-900">In Bearbeitung</span>
                        </div>
                        <span className="text-2xl font-bold text-blue-600">{tasksByStatus.in_progress}</span>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-medium text-gray-900">Abgeschlossen</span>
                        </div>
                        <span className="text-2xl font-bold text-green-600">{tasksByStatus.done}</span>
                      </div>

                      <div className="mt-4 pt-4 border-t">
                        <Button 
                          onClick={() => navigate(createPageUrl('Tasks'))}
                          className="w-full"
                        >
                          Alle Tasks anzeigen
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Meeting Scheduler */}
              <MeetingScheduler teamId={selectedTeam} teamMembers={teamMembers} />

              {/* Calendar Events */}
               {layout?.visible_widgets?.includes('calendar') && (
               <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Team-Kalenderereignisse ({format(currentDate, 'MMMM yyyy', { locale: de })})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    <Button 
                      variant="outline"
                      onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                    >
                      ← Vorheriger Monat
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setCurrentDate(new Date())}
                    >
                      Heute
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                    >
                      Nächster Monat →
                    </Button>
                  </div>

                  {teamEvents.length > 0 ? (
                    <div className="space-y-3">
                      {teamEvents.slice(0, 5).map(event => (
                        <div key={event.id} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{event.title}</p>
                              <p className="text-sm text-gray-600 mt-1">
                                {format(new Date(event.start), 'dd.MM.yyyy HH:mm', { locale: de })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {teamEvents.length > 5 && (
                        <p className="text-sm text-gray-500 text-center">
                          +{teamEvents.length - 5} weitere Ereignisse
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">
                      Keine Kalendereinträge für diesen Monat
                    </p>
                  )}

                  <div className="mt-4 pt-4 border-t">
                    <Button 
                      onClick={() => navigate(createPageUrl('CalendarView'))}
                      variant="outline"
                      className="w-full"
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Zum Kalender
                    </Button>
                  </div>
                </CardContent>
              </Card>
              )}

              {/* Layout Customizer */}
            {userTeamRole && (
              <Card className="lg:col-span-3">
                <LayoutCustomizer teamId={selectedTeam} userRole={userTeamRole} />
              </Card>
            )}

            {/* Team Chat */}
            {layout?.visible_widgets?.includes('chat') && (
              <Card className="lg:col-span-2 h-96">
                <CardHeader>
                  <CardTitle>Team-Chat</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <TeamChat teamId={selectedTeam} />
                </CardContent>
              </Card>
            )}

            {/* Team Documents */}
            {layout?.visible_widgets?.includes('documents') && (
              <Card className="lg:col-span-1">
                <CardContent className="p-6">
                  <TeamDocuments teamId={selectedTeam} />
                </CardContent>
              </Card>
            )}

            {/* Team Analytics */}
            {layout?.visible_widgets?.includes('analytics') && (
              <Card className="lg:col-span-3">
                <CardContent className="p-6">
                  <TeamAnalytics teamId={selectedTeam} teamMembers={teamMembers} />
                </CardContent>
              </Card>
            )}

            {/* Recent Team Tasks */}
            {layout?.visible_widgets?.includes('overview') && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Aktuelle Team-Aufgaben
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {teamTasks.length > 0 ? (
                    <div className="space-y-3">
                      {teamTasks.slice(0, 5).map(task => {
                        const assignee = teamAssignments.find(a => a.task_id === task.id);
                        return (
                          <div key={task.id} className="p-3 bg-gray-50 rounded-lg border flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{task.title}</p>
                              {assignee && (
                                <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  {assignee.assigned_to_email}
                                </p>
                              )}
                            </div>
                            <span className={`text-xs px-2 py-1 rounded ${
                              task.status === 'done' ? 'bg-green-100 text-green-700' :
                              task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {task.status === 'done' ? 'Erledigt' : task.status === 'in_progress' ? 'In Bearbeitung' : 'Zu erledigen'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">
                      Keine Team-Aufgaben zugewiesen
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
            </div>
          )}

          {!selectedTeam && (
            <Card className="p-12 text-center">
              <p className="text-gray-500 mb-4">Wählen Sie ein Team aus, um loszulegen</p>
              <Button 
                onClick={() => navigate(createPageUrl('Teams'))}
              >
                Zu Teams verwalten
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Card>
          )}
          </div>
          </div>
          </FeatureGate>
          </AuthGuard>
          );
          }