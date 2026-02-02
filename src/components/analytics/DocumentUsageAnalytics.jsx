import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Eye, Download, Share2, Lock } from 'lucide-react';

export default function DocumentUsageAnalytics({ documents = [] }) {
  const [chartData] = useState([
    { date: 'Mo', views: 245, downloads: 120, shares: 45, edits: 60 },
    { date: 'Di', views: 320, downloads: 180, shares: 75, edits: 90 },
    { date: 'Mi', views: 280, downloads: 150, shares: 55, edits: 70 },
    { date: 'Do', views: 390, downloads: 210, shares: 95, edits: 110 },
    { date: 'Fr', views: 450, downloads: 280, shares: 130, edits: 150 },
    { date: 'Sa', views: 280, downloads: 140, shares: 60, edits: 80 },
    { date: 'So', views: 190, downloads: 95, shares: 35, edits: 45 }
  ]);

  const metrics = [
    { icon: Eye, label: 'Aufrufe', value: '2,245', trend: '+12%' },
    { icon: Download, label: 'Downloads', value: '1,185', trend: '+8%' },
    { icon: Share2, label: 'Shares', value: '495', trend: '+22%' },
    { icon: Lock, label: 'Zugriffe blockiert', value: '23', trend: '-5%' }
  ];

  return (
    <div className="space-y-4">
      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {metrics.map((metric, idx) => (
          <Card key={idx}>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-600">{metric.label}</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{metric.value}</p>
                </div>
                <metric.icon className="w-4 h-4 text-blue-600" />
              </div>
              <Badge className="mt-2 bg-green-100 text-green-800 text-xs">{metric.trend}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Nutzungstrends (7 Tage)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="views" fill="#3b82f6" />
              <Bar dataKey="downloads" fill="#10b981" />
              <Bar dataKey="shares" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Kumulativer Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="views" stroke="#3b82f6" />
              <Line type="monotone" dataKey="edits" stroke="#8b5cf6" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}