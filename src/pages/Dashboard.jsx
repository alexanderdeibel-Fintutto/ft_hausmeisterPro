import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import AuthGuard from '@/components/AuthGuard';
import FeatureGate from '@/components/hausmeister/FeatureGate';
import { useQuery } from '@tanstack/react-query';

export default function Dashboard() {
  const { data: dashboardData = {}, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const [cases, reminders] = await Promise.all([
        base44.entities.CaseStatus.filter({ user_id: user.id }),
        base44.entities.Reminder.filter({ user_id: user.id })
      ]);

      const active = cases.filter(c => c.status !== 'closed').length;
      const completed = cases.filter(c => c.status === 'closed').length;
      const pending = reminders.filter(r => !r.is_completed).length;

      const byStatus = Object.entries(
        cases.reduce((acc, c) => {
          acc[c.status] = (acc[c.status] || 0) + 1;
          return acc;
        }, {})
      ).map(([status, count]) => ({ name: status, value: count }));

      const timeline = cases.slice(-7).map(c => ({
        date: new Date(c.created_date).toLocaleDateString(),
        progress: c.progress_percentage || 0
      }));

      return {
        activeCases: active,
        completedCases: completed,
        pendingReminders: pending,
        casesByStatus: byStatus,
        timeline
      };
    },
    staleTime: 5 * 60 * 1000
  });

  const data = useMemo(() => dashboardData, [dashboardData]);

  if (isLoading) return <div className="p-6">Lädt...</div>;

  const COLORS = ['#4f46e5', '#7c3aed', '#ec4899', '#f59e0b'];

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Dashboard">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Mein Dashboard</h1>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Aktive Fälle</p>
                    <p className="text-3xl font-bold text-indigo-600 mt-1">{data.activeCases}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-indigo-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Gelöst</p>
                    <p className="text-3xl font-bold text-green-600 mt-1">{data.completedCases}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Anstehend</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{data.pendingReminders}</p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Erfolgsrate</p>
                    <p className="text-3xl font-bold text-yellow-600 mt-1">
                      {data.activeCases + data.completedCases > 0 ? ((data.completedCases / (data.activeCases + data.completedCases)) * 100).toFixed(0) : '0'}%
                    </p>
                  </div>
                  <AlertCircle className="w-8 h-8 text-yellow-600 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Status Verteilung</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={data.casesByStatus} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value">
                      {data.casesByStatus.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fortschritt (letzte 7)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={data.timeline}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="progress" stroke="#4f46e5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      </FeatureGate>
    </AuthGuard>
  );
}