import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Eye, Edit } from 'lucide-react';
import { toast } from 'sonner';

const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function ShareAnalytics({ documentId }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [documentId]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      // Fetch share stats
      const shares = await base44.asServiceRole.entities.DocumentShare.filter({
        document_id: documentId
      });

      // Calculate stats
      const stats = {
        totalShares: shares.length,
        activeShares: shares.filter(s => s.status === 'active').length,
        accessLevels: {
          view: shares.filter(s => s.access_level === 'view').length,
          download: shares.filter(s => s.access_level === 'download').length,
          edit: shares.filter(s => s.access_level === 'edit').length
        },
        byApp: {
          hausmeisterpro: shares.filter(s => s.source_app === 'hausmeisterpro').length,
          mietrecht: shares.filter(s => s.source_app === 'mietrecht').length,
          core: shares.filter(s => s.source_app === 'core').length
        },
        sharedWith: shares.map(s => ({
          email: s.shared_with_email,
          accessLevel: s.access_level,
          date: s.created_date
        }))
      };

      setAnalytics(stats);
    } catch (error) {
      console.error('Analytics error:', error);
      toast.error('Fehler beim Laden der Analytik');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return <div className="text-center py-8 text-gray-500">Lädt...</div>;
  }

  const accessData = [
    { name: 'Ansicht', value: analytics.accessLevels.view },
    { name: 'Download', value: analytics.accessLevels.download },
    { name: 'Bearbeitung', value: analytics.accessLevels.edit }
  ].filter(d => d.value > 0);

  const appData = [
    { name: 'HausmeisterPro', value: analytics.byApp.hausmeisterpro },
    { name: 'MietRecht', value: analytics.byApp.mietrecht },
    { name: 'Core', value: analytics.byApp.core }
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-gray-600">Gesamt geteilt</p>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalShares}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-gray-600">Aktiv</p>
            <p className="text-2xl font-bold text-green-600">{analytics.activeShares}</p>
          </CardContent>
        </Card>
      </div>

      {/* Access Level Distribution */}
      {accessData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Zugriffsniveaus</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={accessData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {accessData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* App Distribution */}
      {appData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Nach App</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={appData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Shared With Details */}
      {analytics.sharedWith.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Geteilt mit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.sharedWith.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700 truncate">{item.email}</span>
                  <Badge variant="outline" className="text-xs">
                    {item.accessLevel === 'view' && <Eye className="w-3 h-3 mr-1" />}
                    {item.accessLevel === 'download' && <Download className="w-3 h-3 mr-1" />}
                    {item.accessLevel === 'edit' && <Edit className="w-3 h-3 mr-1" />}
                    {item.accessLevel}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}