import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertCircle } from 'lucide-react';

export default function PredictiveAnalytics() {
  const [forecastData] = useState([
    { month: 'Jan', actual: 120, forecast: 120, confidence: 95 },
    { month: 'Feb', actual: 150, forecast: 155, confidence: 92 },
    { month: 'Mär', actual: 180, forecast: 188, confidence: 88 },
    { month: 'Apr', forecast: 210, confidence: 78 },
    { month: 'Mai', forecast: 245, confidence: 72 },
    { month: 'Jun', forecast: 280, confidence: 65 }
  ]);

  const [predictions] = useState([
    { name: 'Speicher wird in 15 Tagen voll', probability: 87, severity: 'high' },
    { name: 'Erhöhte Zugriffe am Freitag erwartet', probability: 92, severity: 'low' },
    { name: 'Möglicher Datenverlust erkannt', probability: 12, severity: 'critical' },
    { name: 'Compliance-Audit fällig', probability: 100, severity: 'medium' }
  ]);

  return (
    <div className="space-y-4">
      {/* Forecast Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Dokumentwachstum-Prognose
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={forecastData}>
              <defs>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="actual" stroke="#10b981" fill="#10b981" />
              <Area type="monotone" dataKey="forecast" stroke="#3b82f6" fill="url(#colorForecast)" strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Intelligente Vorhersagen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {predictions.map((pred, idx) => (
              <div key={idx} className="p-2 bg-gray-50 rounded text-xs border-l-4"
                style={{
                  borderColor: pred.severity === 'critical' ? '#ef4444' : pred.severity === 'high' ? '#f59e0b' : '#10b981'
                }}
              >
                <div className="flex items-start justify-between mb-1">
                  <p className="font-medium text-gray-900">{pred.name}</p>
                  <Badge className={
                    pred.severity === 'critical' ? 'bg-red-100 text-red-800' :
                    pred.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                    pred.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }>
                    {pred.probability}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}