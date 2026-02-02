import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Users, CheckCircle, Clock } from 'lucide-react';

export default function TeamAnalytics({ teamId, teamMembers = [] }) {
  const { data: tasks = [] } = useQuery({
    queryKey: ['teamTasks', teamId],
    queryFn: () => base44.entities.Task.list()
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ['teamAssignments', teamId],
    queryFn: () => base44.entities.TaskAssignment.list()
  });

  const memberEmails = teamMembers.map(m => m.user_email);
  const teamTasks = tasks.filter(t => {
    const assignment = assignments.find(a => a.task_id === t.id);
    return assignment && memberEmails.includes(assignment.assigned_to_email);
  });

  // Status Distribution
  const statusData = [
    { name: 'Zu erledigen', value: teamTasks.filter(t => t.status === 'todo').length, fill: '#fbbf24' },
    { name: 'In Bearbeitung', value: teamTasks.filter(t => t.status === 'in_progress').length, fill: '#3b82f6' },
    { name: 'Abgeschlossen', value: teamTasks.filter(t => t.status === 'done').length, fill: '#10b981' }
  ];

  // Member Workload
  const memberData = teamMembers.map(member => {
    const memberTasks = teamTasks.filter(t => {
      const assignment = assignments.find(a => a.task_id === t.id);
      return assignment?.assigned_to_email === member.user_email;
    });
    return {
      name: member.user_email.split('@')[0],
      total: memberTasks.length,
      completed: memberTasks.filter(t => t.status === 'done').length
    };
  });

  // Completion Rate
  const completedCount = teamTasks.filter(t => t.status === 'done').length;
  const completionRate = teamTasks.length > 0 ? Math.round((completedCount / teamTasks.length) * 100) : 0;

  // Priority Distribution
  const priorityData = [
    { name: 'Hoch', value: teamTasks.filter(t => t.priority === 'high').length, fill: '#ef4444' },
    { name: 'Mittel', value: teamTasks.filter(t => t.priority === 'medium').length, fill: '#f59e0b' },
    { name: 'Niedrig', value: teamTasks.filter(t => t.priority === 'low').length, fill: '#3b82f6' }
  ];

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-green-600" />
        Team-Performance
      </h3>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600">Gesamt-Tasks</p>
            <p className="text-2xl font-bold text-gray-900">{teamTasks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Abgeschlossen
            </p>
            <p className="text-2xl font-bold text-green-600">{completedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600">Erfolgsquote</p>
            <p className="text-2xl font-bold text-blue-600">{completionRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 flex items-center gap-1">
              <Users className="w-3 h-3" />
              Mitglieder
            </p>
            <p className="text-2xl font-bold text-purple-600">{teamMembers.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Status-Verteilung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Prioritäts-Verteilung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Member Workload */}
      {memberData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Mitgliedersauslastung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={memberData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#3b82f6" name="Gesamt" />
                <Bar dataKey="completed" fill="#10b981" name="Abgeschlossen" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}