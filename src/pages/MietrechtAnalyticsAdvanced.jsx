import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, MessageSquare, Zap } from 'lucide-react';
import AuthGuard from '@/components/AuthGuard';
import { toast } from 'sonner';

export default function MietrechtAnalyticsAdvanced() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadAnalytics();
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const loadAnalytics = async () => {
    try {
      const conversations = await base44.entities.MietrechtConversation.filter({}, '-created_date', 100);

      const stats = {
        totalConversations: conversations.length,
        totalMessages: conversations.reduce((sum, c) => sum + (c.messages?.length || 0), 0),
        averageMessagesPerConversation: conversations.length > 0
          ? Math.round(conversations.reduce((sum, c) => sum + (c.messages?.length || 0), 0) / conversations.length)
          : 0,
        favoriteCount: conversations.filter(c => c.is_favorite).length,
        archivedCount: conversations.filter(c => c.is_archived).length,
        topTopics: getTopTopics(conversations),
        topTags: getTopTags(conversations),
        trendData: getTrendData(conversations),
        topicsWithRisks: getTopicsWithRisks(conversations),
        engagementByTopic: getEngagementByTopic(conversations)
      };

      setStats(stats);
    } catch (err) {
      toast.error('Fehler beim Laden der Analytics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTopTopics = (convs) => {
    const topics = {};
    convs.forEach(c => {
      if (c.topic) {
        topics[c.topic] = (topics[c.topic] || 0) + 1;
      }
    });
    return Object.entries(topics)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  };

  const getTopTags = (convs) => {
    const tags = {};
    convs.forEach(c => {
      c.tags?.forEach(tag => {
        tags[tag] = (tags[tag] || 0) + 1;
      });
    });
    return Object.entries(tags)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, value]) => ({ name, value }));
  };

  const getTrendData = (convs) => {
    const data = {};
    convs.forEach(c => {
      const date = new Date(c.created_date).toLocaleDateString('de-DE');
      data[date] = (data[date] || 0) + 1;
    });
    return Object.entries(data)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-30)
      .map(([date, conversations]) => ({ date, conversations }));
  };

  const getTopicsWithRisks = (convs) => {
    const topics = {};
    convs.forEach(c => {
      if (c.topic) {
        topics[c.topic] = {
          count: (topics[c.topic]?.count || 0) + 1,
          avgMessages: ((topics[c.topic]?.totalMessages || 0) + (c.messages?.length || 0)) / ((topics[c.topic]?.count || 0) + 1)
        };
        topics[c.topic].totalMessages = (topics[c.topic]?.totalMessages || 0) + (c.messages?.length || 0);
      }
    });
    return Object.entries(topics)
      .map(([name, data]) => ({
        topic: name,
        conversations: data.count,
        engagement: Math.round(data.avgMessages)
      }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 6);
  };

  const getEngagementByTopic = (convs) => {
    const engagement = {};
    convs.forEach(c => {
      if (c.topic) {
        engagement[c.topic] = (engagement[c.topic] || 0) + (c.messages?.length || 0);
      }
    });
    return Object.entries(engagement)
      .map(([topic, messages]) => ({ topic, messages }))
      .sort((a, b) => b.messages - a.messages)
      .slice(0, 8);
  };

  const COLORS = ['#4f46e5', '#7c3aed', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#0ea5e9', '#6366f1'];

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Erweiterte Analytics</h1>
            <p className="text-gray-600">Detaillierte Einblicke in Ihre Mietrecht-Konversationen</p>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Konversationen</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.totalConversations}</p>
                  </div>
                  <MessageSquare className="w-8 h-8 text-indigo-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Gesamt-Nachrichten</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.totalMessages}</p>
                  </div>
                  <Zap className="w-8 h-8 text-yellow-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Ø Nachrichten</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.averageMessagesPerConversation}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Favoriten</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.favoriteCount}</p>
                  </div>
                  <Users className="w-8 h-8 text-pink-600 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Trend (letzte 30 Tage)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats?.trendData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="conversations" stroke="#4f46e5" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Top Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top Themen</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stats?.topTopics || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#4f46e5" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Tags Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tags-Verteilung</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stats?.topTags || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {(stats?.topTags || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Engagement */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Engagement nach Thema</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stats?.engagementByTopic || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="topic" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="messages" fill="#7c3aed" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Themen-Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Thema</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">Konversationen</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">Ø Engagement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.topicsWithRisks?.map((row, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{row.topic}</td>
                        <td className="text-center py-3 px-4">{row.conversations}</td>
                        <td className="text-center py-3 px-4">
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-xs">
                            {row.engagement} Nachrichten
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}