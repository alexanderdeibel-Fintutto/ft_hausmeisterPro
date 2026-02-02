import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, FileText, Share2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function ShareAnalyticsDashboard() {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalShares: 0,
    activeShares: 0,
    totalUsers: 0,
    byApp: {},
    byAccessLevel: {},
    byStatus: {}
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const allShares = await base44.asServiceRole.entities.DocumentShare.list();
      setShares(allShares);

      // Calculate stats
      const byApp = {};
      const byAccessLevel = {};
      const byStatus = {};
      const uniqueUsers = new Set();

      for (const share of allShares) {
        // By App
        byApp[share.source_app] = (byApp[share.source_app] || 0) + 1;

        // By Access Level
        byAccessLevel[share.access_level] = (byAccessLevel[share.access_level] || 0) + 1;

        // By Status
        byStatus[share.status] = (byStatus[share.status] || 0) + 1;

        // Unique Users
        uniqueUsers.add(share.shared_with_email);
      }

      setStats({
        totalShares: allShares.length,
        activeShares: byStatus['active'] || 0,
        totalUsers: uniqueUsers.size,
        byApp,
        byAccessLevel,
        byStatus
      });
    } catch (error) {
      console.error('Analytics load error:', error);
      toast.error('Fehler beim Laden der Analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  const appData = Object.entries(stats.byApp).map(([app, count]) => ({
    name: app === 'hausmeisterpro' ? 'HausmeisterPro' : app === 'mietrecht' ? 'MietRecht' : 'Core',
    value: count
  }));

  const accessData = Object.entries(stats.byAccessLevel).map(([level, count]) => ({
    name: level === 'view' ? 'Ansicht' : level === 'download' ? 'Download' : 'Bearbeitung',
    value: count
  }));

  const statusData = Object.entries(stats.byStatus).map(([status, count]) => ({
    name: status === 'active' ? 'Aktiv' : status === 'revoked' ? 'Widerrufen' : 'Abgelaufen',
    value: count
  }));

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Gesamt Freigaben</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalShares}</p>
              </div>
              <Share2 className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Aktive Freigaben</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeShares}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Benutzer</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Aktiv Rate</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalShares > 0 ? Math.round((stats.activeShares / stats.totalShares) * 100) : 0}%
                </p>
              </div>
              <FileText className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* By App */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Freigaben nach App</CardTitle>
          </CardHeader>
          <CardContent>
            {appData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={appData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Daten</p>
            )}
          </CardContent>
        </Card>

        {/* By Access Level */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Nach Zugriffslevel</CardTitle>
          </CardHeader>
          <CardContent>
            {accessData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={accessData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {accessData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Daten</p>
            )}
          </CardContent>
        </Card>

        {/* By Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Nach Status</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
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
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Daten</p>
            )}
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Zusammenfassung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Aktiv:</span>
              <Badge className="bg-green-100 text-green-800">{stats.byStatus['active'] || 0}</Badge>
            </div>
            <div className="flex justify-between items-center py-2 border-t">
              <span className="text-gray-600">Widerrufen:</span>
              <Badge className="bg-red-100 text-red-800">{stats.byStatus['revoked'] || 0}</Badge>
            </div>
            <div className="flex justify-between items-center py-2 border-t">
              <span className="text-gray-600">Abgelaufen:</span>
              <Badge className="bg-yellow-100 text-yellow-800">{stats.byStatus['expired'] || 0}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}