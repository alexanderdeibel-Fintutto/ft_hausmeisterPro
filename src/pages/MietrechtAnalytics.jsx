import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '@/components/AuthGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MessageCircle, TrendingUp, FileText, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function MietrechtAnalytics() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [topicsData, setTopicsData] = useState([]);
  const [trendsData, setTrendsData] = useState([]);
  const [themeData, setThemeData] = useState([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      
      // Alle Konversationen laden
      const convs = await base44.entities.MietrechtConversation.filter({
        user_id: user.id,
        is_archived: false
      }, '-created_date', 1000);

      if (convs.length === 0) {
        setStats({
          total: 0,
          avgMessages: 0,
          topTopics: [],
          favoriteCount: 0
        });
        setLoading(false);
        return;
      }

      // Statistiken berechnen
      const favoriteCount = convs.filter(c => c.is_favorite).length;
      const totalMessages = convs.reduce((sum, c) => sum + (c.messages?.length || 0), 0);
      const avgMessages = Math.round(totalMessages / convs.length);

      // Topics analysieren
      const topicCounts = {};
      convs.forEach(c => {
        const topic = c.topic || 'Sonstiges';
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
      });

      const topTopics = Object.entries(topicCounts)
        .map(([topic, count]) => ({ topic, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Trends über Zeit (letzte 30 Tage)
      const now = new Date();
      const dailyData = {};
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('de-DE', { month: 'short', day: 'numeric' });
        dailyData[dateStr] = 0;
      }

      convs.forEach(c => {
        const date = new Date(c.created_date);
        const dateStr = date.toLocaleDateString('de-DE', { month: 'short', day: 'numeric' });
        if (dailyData.hasOwnProperty(dateStr)) {
          dailyData[dateStr]++;
        }
      });

      const trendsData = Object.entries(dailyData).map(([date, count]) => ({ date, count }));

      // Tags analysieren
      const tagCounts = {};
      convs.forEach(c => {
        if (c.tags) {
          c.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        }
      });

      const themeData = Object.entries(tagCounts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);

      setStats({
        total: convs.length,
        avgMessages,
        topTopics,
        favoriteCount,
        totalMessages,
        oldestDate: convs[convs.length - 1]?.created_date
      });

      setTrendsData(trendsData);
      setThemeData(themeData);
      setTopicsData(topTopics);
    } catch (err) {
      console.error('Error loading analytics:', err);
      toast.error('Fehler beim Laden der Analytik');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AuthGuard>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </AuthGuard>
    );
  }

  const COLORS = ['#4f46e5', '#7c3aed', '#06b6d4', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3 mb-2">
              <TrendingUp className="w-8 h-8 text-indigo-600" />
              Konversations-Analytics
            </h1>
            <p className="text-gray-600">Einblicke in deine Mietrecht-Fragen und Muster</p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <MessageCircle className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{stats?.total || 0}</p>
                  <p className="text-sm text-gray-600">Konversationen</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <FileText className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{stats?.totalMessages || 0}</p>
                  <p className="text-sm text-gray-600">Nachrichten</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{stats?.avgMessages || 0}</p>
                  <p className="text-sm text-gray-600">∅ pro Konversation</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{stats?.favoriteCount || 0}</p>
                  <p className="text-sm text-gray-600">Favoriten</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Topics Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top Themen</CardTitle>
              </CardHeader>
              <CardContent>
                {topicsData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topicsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="topic" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#4f46e5" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-gray-500 py-8">Keine Daten verfügbar</p>
                )}
              </CardContent>
            </Card>

            {/* Tags Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Häufigste Tags</CardTitle>
              </CardHeader>
              <CardContent>
                {themeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={themeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name} (${value})`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {themeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-gray-500 py-8">Keine Tags vorhanden</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Aktivität (letzte 30 Tage)</CardTitle>
            </CardHeader>
            <CardContent>
              {trendsData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      angle={-45} 
                      textAnchor="end" 
                      height={80}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#4f46e5" 
                      dot={false}
                      name="Konversationen"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray-500 py-8">Keine Daten verfügbar</p>
              )}
            </CardContent>
          </Card>

          {/* Insights */}
          {stats && stats.total > 0 && (
            <Card className="mt-8 bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg text-blue-900">💡 Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-blue-800">
                  • Du hast <strong>{stats.total} Konversationen</strong> mit insgesamt <strong>{stats.totalMessages} Nachrichten</strong>
                </p>
                {topicsData.length > 0 && (
                  <p className="text-sm text-blue-800">
                    • Das häufigste Thema ist <strong>{topicsData[0].topic}</strong> ({topicsData[0].count} Konversationen)
                  </p>
                )}
                <p className="text-sm text-blue-800">
                  • Du hast <strong>{stats.favoriteCount}</strong> Konversationen als Favorit markiert
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}