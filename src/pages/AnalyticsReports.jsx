import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';
import FeatureGate from '@/components/hausmeister/FeatureGate';

export default function AnalyticsReports() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = await base44.auth.me();
      const casesList = await base44.entities.CaseStatus.filter(
        { user_id: user.id },
        '-created_date'
      );
      setCases(casesList || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Lädt...</div>;

  // Statistics
  const totalCases = cases.length;
  const resolvedCases = cases.filter(c => c.status === 'resolved').length;
  const urgentCases = cases.filter(c => c.priority === 'urgent').length;
  const avgProgress = cases.reduce((sum, c) => sum + (c.progress_percentage || 0), 0) / totalCases || 0;

  // Case Type Distribution
  const caseTypeData = Object.entries(
    cases.reduce((acc, c) => {
      acc[c.case_type] = (acc[c.case_type] || 0) + 1;
      return acc;
    }, {})
  ).map(([type, count]) => ({ name: type, value: count }));

  // Status Distribution
  const statusData = Object.entries(
    cases.reduce((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {})
  ).map(([status, count]) => ({ name: status, value: count }));

  // Timeline
  const timelineData = cases
    .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))
    .slice(-7)
    .map(c => ({
      date: new Date(c.created_date).toLocaleDateString(),
      progress: c.progress_percentage || 0
    }));

  const COLORS = ['#4f46e5', '#7c3aed', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9'];

  return (
    <AuthGuard>
      <FeatureGate requiredTier="pro" featureName="Berichte & Analysen">
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Berichte & Analysen</h1>
            <Button className="bg-indigo-600">
              <Download className="w-4 h-4 mr-2" />
              PDF exportieren
            </Button>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Gesamt Fälle</p>
                <p className="text-3xl font-bold text-indigo-600">{totalCases}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Gelöst</p>
                <p className="text-3xl font-bold text-green-600">{resolvedCases}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Dringend</p>
                <p className="text-3xl font-bold text-red-600">{urgentCases}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Ø Fortschritt</p>
                <p className="text-3xl font-bold text-blue-600">{avgProgress.toFixed(0)}%</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Case Types */}
            <Card>
              <CardHeader>
                <CardTitle>Falltypen</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={caseTypeData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} fill="#8884d8" dataKey="value">
                      {caseTypeData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Status Verteilung</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#4f46e5" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Fortschritt Timeline (letzte 7 Fälle)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="progress" stroke="#4f46e5" name="Fortschritt %" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
      </FeatureGate>
    </AuthGuard>
  );
}