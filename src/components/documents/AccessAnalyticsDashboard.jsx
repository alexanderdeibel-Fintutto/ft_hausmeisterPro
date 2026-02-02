import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Eye, Share2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AccessAnalyticsDashboard({ documentId }) {
  const [analytics, setAnalytics] = useState(null);
  const [accessLogs, setAccessLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [documentId]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const logs = await base44.asServiceRole.entities.AuditLog.filter(
        { entity_id: documentId, action: { $in: ['view', 'download'] } },
        '-timestamp',
        500
      );

      setAccessLogs(logs || []);

      // Calculate analytics
      const stats = {
        totalViews: logs?.filter(l => l.action === 'view').length || 0,
        totalDownloads: logs?.filter(l => l.action === 'download').length || 0,
        uniqueUsers: new Set(logs?.map(l => l.user_email)).size,
        lastAccess: logs?.[0]?.timestamp || null,
        accessTrend: calculateAccessTrend(logs),
        accessByUser: calculateAccessByUser(logs),
        actionBreakdown: [
          { name: 'Views', value: logs?.filter(l => l.action === 'view').length || 0 },
          { name: 'Downloads', value: logs?.filter(l => l.action === 'download').length || 0 }
        ]
      };

      setAnalytics(stats);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden der Analytik');
    } finally {
      setLoading(false);
    }
  };

  function calculateAccessTrend(logs) {
    const trend = {};
    logs?.forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString('de-DE');
      trend[date] = (trend[date] || 0) + 1;
    });

    return Object.entries(trend)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-7)
      .map(([date, count]) => ({ date, count }));
  }

  function calculateAccessByUser(logs) {
    const byUser = {};
    logs?.forEach(log => {
      byUser[log.user_email] = (byUser[log.user_email] || 0) + 1;
    });

    return Object.entries(byUser)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([user, count]) => ({ user, count }));
  }

  const COLORS = ['#3b82f6', '#ef4444'];

  if (loading) {
    return <div className="text-center py-8 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Ansichten</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalViews || 0}</p>
              </div>
              <Eye className="w-8 h-8 text-blue-500 opacity-30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Downloads</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalDownloads || 0}</p>
              </div>
              <Download className="w-8 h-8 text-green-500 opacity-30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Nutzer</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.uniqueUsers || 0}</p>
              </div>
              <Share2 className="w-8 h-8 text-purple-500 opacity-30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Access Trend */}
      {analytics?.accessTrend.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Zugriffe (letzte 7 Tage)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.accessTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Action Breakdown */}
      {analytics?.actionBreakdown && (
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Aktionsverteilung</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={analytics.actionBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Users */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Top Nutzer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics?.accessByUser.map((user, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="text-gray-700 truncate">{user.user}</span>
                    <Badge variant="secondary">{user.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}