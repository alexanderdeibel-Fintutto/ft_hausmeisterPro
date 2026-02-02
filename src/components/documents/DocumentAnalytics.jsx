import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Eye, Download, Share2, Clock } from 'lucide-react';

export default function DocumentAnalytics({ documentId, document }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [documentId]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      // Fetch access logs
      const logs = await base44.asServiceRole.entities.AuditLog.filter(
        { entity_id: documentId, entity_type: 'Document' },
        '-timestamp',
        100
      );

      if (logs && logs.length > 0) {
        // Group by action
        const actionCounts = {};
        const dailyAccess = {};
        
        logs.forEach(log => {
          actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
          
          const date = new Date(log.timestamp).toLocaleDateString('de-DE');
          dailyAccess[date] = (dailyAccess[date] || 0) + 1;
        });

        const uniqueUsers = new Set(logs.map(l => l.user_email)).size;
        
        setAnalytics({
          totalAccess: logs.length,
          uniqueUsers,
          actionBreakdown: Object.entries(actionCounts).map(([action, count]) => ({
            action: action.charAt(0).toUpperCase() + action.slice(1),
            count
          })),
          dailyAccess: Object.entries(dailyAccess)
            .sort((a, b) => new Date(a[0]) - new Date(b[0]))
            .map(([date, count]) => ({ date, accesses: count })),
          lastAccess: logs[0]?.timestamp,
          topUsers: logs
            .reduce((acc, log) => {
              const user = acc.find(u => u.email === log.user_email);
              if (user) user.count++;
              else acc.push({ email: log.user_email, count: 1 });
              return acc;
            }, [])
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
        });
      }
    } catch (error) {
      console.error('Analytics error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt Analysen...</div>;
  }

  if (!analytics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Dokumentanalytics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 text-xs py-4">Noch keine Daten verfügbar</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xs text-gray-600">Zugriffe</p>
                <p className="text-lg font-bold text-gray-900">{analytics.totalAccess}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-xs text-gray-600">Nutzer</p>
                <p className="text-lg font-bold text-gray-900">{analytics.uniqueUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <div>
                <p className="text-xs text-gray-600">Letzter Zugriff</p>
                <p className="text-xs font-bold text-gray-900">
                  {analytics.lastAccess ? new Date(analytics.lastAccess).toLocaleDateString('de-DE') : '–'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Aktionen</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.actionBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="action" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => v} />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Daily Access Chart */}
      {analytics.dailyAccess.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Tägliche Zugriffe</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.dailyAccess}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="accesses" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Top Users */}
      {analytics.topUsers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top Nutzer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.topUsers.map((user, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-xs text-gray-700">{user.email}</span>
                  <Badge variant="secondary" className="text-xs">{user.count} Zugriffe</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}