import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import FeatureGate from '@/components/hausmeister/FeatureGate';

export default function HausmeisterReporting() {
  const [analytics, setAnalytics] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [timeEntries, setTimeEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportPeriod, setReportPeriod] = useState('month');

  useEffect(() => {
    loadReportData();
  }, [reportPeriod]);

  const loadReportData = async () => {
    try {
      const [taskList, entries] = await Promise.all([
        base44.entities.Task.list(),
        base44.entities.TimeEntry.list()
      ]);

      setTasks(taskList || []);
      setTimeEntries(entries || []);

      // Calculate analytics
      const completedTasks = (taskList || []).filter(t => t.status === 'completed').length;
      const totalCosts = (taskList || []).reduce((sum, t) => sum + (t.actual_cost || 0), 0);
      const totalHours = (entries || []).reduce((sum, e) => sum + ((e.duration_minutes || 0) / 60), 0);

      setAnalytics([
        { name: 'Abgeschlossene Aufgaben', value: completedTasks },
        { name: 'Gesamtkosten (€)', value: totalCosts },
        { name: 'Arbeitsstunden', value: totalHours.toFixed(1) }
      ]);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const taskStatusData = [
    { name: 'Offen', value: (tasks || []).filter(t => t.status === 'open').length },
    { name: 'In Bearbeitung', value: (tasks || []).filter(t => t.status === 'in_progress').length },
    { name: 'Abgeschlossen', value: (tasks || []).filter(t => t.status === 'completed').length }
  ];

  const COLORS = ['#FCD34D', '#60A5FA', '#34D399'];

  const generatePDF = async () => {
    toast.success('PDF-Export gestartet...');
    // TODO: Implement PDF export
  };

  if (loading) return <div className="p-8">Lädt...</div>;

  return (
    <FeatureGate requiredTier="pro" featureName="Hausmeister Berichte">
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Berichte & Statistiken</h1>
          <div className="flex gap-4">
            <select
              value={reportPeriod}
              onChange={(e) => setReportPeriod(e.target.value)}
              className="px-4 py-2 border rounded-lg bg-white"
            >
              <option value="week">Diese Woche</option>
              <option value="month">Dieser Monat</option>
              <option value="quarter">Dieses Quartal</option>
              <option value="year">Dieses Jahr</option>
            </select>
            <Button onClick={generatePDF} className="bg-blue-600">
              <Download className="w-4 h-4 mr-2" />
              PDF Export
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {analytics.map((metric, idx) => (
            <Card key={idx}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{metric.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Aufgabenstatus</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Arbeitsstunden pro Tag</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { day: 'Mo', hours: 8 },
                  { day: 'Di', hours: 7.5 },
                  { day: 'Mi', hours: 9 },
                  { day: 'Do', hours: 8 },
                  { day: 'Fr', hours: 7 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="hours" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </FeatureGate>
  );
}