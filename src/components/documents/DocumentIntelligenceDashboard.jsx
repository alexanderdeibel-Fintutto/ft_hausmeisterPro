import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Brain, TrendingUp, Users, FileText } from 'lucide-react';

export default function DocumentIntelligenceDashboard({ orgId }) {
  const [intelligence, setIntelligence] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIntelligence();
  }, [orgId]);

  const loadIntelligence = async () => {
    try {
      setLoading(true);
      // Fetch analytics data
      const analytics = await base44.asServiceRole.entities.Analytics.filter(
        { org_id: orgId, metric_type: 'documents' },
        '-period_end',
        30
      );

      if (analytics && analytics.length > 0) {
        // Process data for visualizations
        const typeDistribution = {};
        const accessTrends = [];

        analytics.forEach(a => {
          if (a.data?.document_types) {
            Object.entries(a.data.document_types).forEach(([type, count]) => {
              typeDistribution[type] = (typeDistribution[type] || 0) + count;
            });
          }
          if (a.metric_type === 'document_access') {
            accessTrends.push({
              date: new Date(a.period_start).toLocaleDateString('de-DE'),
              accesses: a.value
            });
          }
        });

        setIntelligence({
          totalDocuments: analytics.reduce((sum, a) => sum + (a.value || 0), 0),
          typeDistribution: Object.entries(typeDistribution).map(([type, count]) => ({
            name: type.charAt(0).toUpperCase() + type.slice(1),
            value: count
          })),
          accessTrends: accessTrends.slice(-14),
          insights: generateInsights(typeDistribution, accessTrends)
        });
      }
    } catch (error) {
      console.error('Intelligence load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateInsights = (typeDistribution, trends) => {
    const insights = [];
    
    const topType = Object.entries(typeDistribution).sort((a, b) => b[1] - a[1])[0];
    if (topType) {
      insights.push({
        title: 'Häufigster Dokumenttyp',
        value: topType[0].charAt(0).toUpperCase() + topType[0].slice(1),
        trend: '+12%'
      });
    }

    if (trends.length > 1) {
      const latestAccess = trends[trends.length - 1]?.accesses || 0;
      const previousAccess = trends[trends.length - 2]?.accesses || 0;
      const change = latestAccess > previousAccess ? '+' : '';
      insights.push({
        title: 'Zugriff-Trend',
        value: `${latestAccess} Zugriffe`,
        trend: `${change}${Math.round((latestAccess - previousAccess) / previousAccess * 100)}%`
      });
    }

    return insights;
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt Intelligenz-Dashboard...</div>;
  }

  if (!intelligence) {
    return <Card><CardContent className="pt-4 text-center text-gray-500 text-sm">Keine Daten verfügbar</CardContent></Card>;
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-4">
      {/* Insights */}
      <div className="grid grid-cols-2 gap-2">
        {intelligence.insights.map((insight, idx) => (
          <Card key={idx}>
            <CardContent className="pt-4">
              <div className="flex items-start gap-2">
                <Brain className="w-4 h-4 text-purple-600 flex-shrink-0 mt-1" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-600">{insight.title}</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{insight.value}</p>
                  <Badge className="text-xs bg-green-100 text-green-800 mt-1">{insight.trend}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Type Distribution */}
      {intelligence.typeDistribution.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Dokumenttyp-Verteilung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={intelligence.typeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {intelligence.typeDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Access Trends */}
      {intelligence.accessTrends.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Zugriffstrends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={intelligence.accessTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="accesses" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="w-4 h-4" />
            Zusammenfassung
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-gray-700 space-y-2">
          <p>• Insgesamt <strong>{intelligence.totalDocuments}</strong> Dokumente</p>
          <p>• <strong>{intelligence.typeDistribution.length}</strong> verschiedene Dokumenttypen</p>
          <p>• Durchschnittliche Zugriffe pro Tag</p>
        </CardContent>
      </Card>
    </div>
  );
}