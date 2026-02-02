import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, Clock, DollarSign, Target, Award, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { base44 } from '@/api/base44Client';

export default function OwnerDashboard() {
  const [analytics, setAnalytics] = useState({
    teamPerformance: [],
    costTrends: [],
    efficiency: {},
    bottlenecks: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      // Load tasks and time entries for analysis
      const tasks = await base44.entities.Task.list();
      const timeEntries = await base44.entities.TimeEntry.list();
      const members = await base44.entities.OrgMember.list();

      // Team performance analysis
      const teamPerf = members.map(member => {
        const memberTasks = tasks.filter(t => t.assigned_to === member.user_id);
        const completed = memberTasks.filter(t => t.status === 'completed').length;
        const total = memberTasks.length;
        const memberTime = timeEntries.filter(e => e.user_id === member.user_id);
        const totalHours = memberTime.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / 60;

        return {
          name: member.user_id.substring(0, 8),
          completed,
          total,
          efficiency: total > 0 ? Math.round((completed / total) * 100) : 0,
          hours: Math.round(totalHours * 10) / 10
        };
      });

      // Cost trends (last 7 days)
      const costTrends = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayTasks = tasks.filter(t => 
          t.completed_at && t.completed_at.startsWith(dateStr)
        );
        const cost = dayTasks.reduce((sum, t) => sum + (t.actual_cost || 0), 0);
        
        costTrends.push({
          date: dateStr.slice(5),
          cost: Math.round(cost)
        });
      }

      // Efficiency metrics
      const allCompleted = tasks.filter(t => t.status === 'completed');
      const avgCompletionTime = allCompleted.length > 0
        ? allCompleted.reduce((sum, t) => {
            if (t.started_at && t.completed_at) {
              const duration = new Date(t.completed_at) - new Date(t.started_at);
              return sum + duration;
            }
            return sum;
          }, 0) / allCompleted.length / (1000 * 60 * 60)
        : 0;

      // Bottlenecks (tasks taking too long)
      const bottlenecks = tasks
        .filter(t => t.status === 'in_progress' && t.started_at)
        .map(t => {
          const duration = (Date.now() - new Date(t.started_at)) / (1000 * 60 * 60);
          return { ...t, duration };
        })
        .filter(t => t.duration > 24)
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 5);

      setAnalytics({
        teamPerformance: teamPerf,
        costTrends,
        efficiency: {
          avgCompletionTime: Math.round(avgCompletionTime * 10) / 10,
          completionRate: tasks.length > 0 ? Math.round((allCompleted.length / tasks.length) * 100) : 0,
          totalCosts: tasks.reduce((sum, t) => sum + (t.actual_cost || 0), 0)
        },
        bottlenecks
      });
    } catch (error) {
      console.error('Analytics loading failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Lade Analytics...</div>;
  }

  const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">⏱️ Ø Bearbeitungszeit</p>
                <p className="text-3xl font-bold text-gray-900">{analytics.efficiency.avgCompletionTime}h</p>
              </div>
              <Clock className="w-12 h-12 text-indigo-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">✅ Erledigungsrate</p>
                <p className="text-3xl font-bold text-gray-900">{analytics.efficiency.completionRate}%</p>
              </div>
              <Target className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">💰 Gesamtkosten</p>
                <p className="text-3xl font-bold text-gray-900">{Math.round(analytics.efficiency.totalCosts)}€</p>
              </div>
              <DollarSign className="w-12 h-12 text-yellow-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Performance */}
      <Card>
        <CardHeader>
          <CardTitle>👥 Team-Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.teamPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" fill="#10b981" name="Erledigt" />
              <Bar dataKey="total" fill="#6b7280" name="Gesamt" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cost Trends */}
      <Card>
        <CardHeader>
          <CardTitle>📈 Kostenentwicklung (7 Tage)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={analytics.costTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="cost" stroke="#4f46e5" strokeWidth={2} name="Kosten (€)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bottlenecks */}
      {analytics.bottlenecks.length > 0 && (
        <Card className="border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              ⚠️ Engpässe - Aufgaben dauern zu lange
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.bottlenecks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-600">In Bearbeitung seit {Math.round(task.duration)}h</p>
                  </div>
                  <span className="px-3 py-1 bg-red-600 text-white rounded-full text-sm font-medium">
                    Kritisch
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}