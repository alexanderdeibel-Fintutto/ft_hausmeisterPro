import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function DataPipelineMonitor() {
  const [metrics] = useState({
    throughput: [
      { time: '10:00', records: 1200 },
      { time: '11:00', records: 1450 },
      { time: '12:00', records: 1380 },
      { time: '13:00', records: 1620 }
    ],
    alerts: [
      { id: 1, type: 'warning', message: 'High latency in Salesforce pipeline', time: '2h ago' },
      { id: 2, type: 'info', message: 'Pipeline completed successfully', time: '4h ago' }
    ]
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Pipeline Monitor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={metrics.throughput}>
            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="records" stroke="#10b981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
        <div className="space-y-1">
          <p className="text-xs font-medium text-gray-700 mb-1">Recent Alerts</p>
          {metrics.alerts.map(a => (
            <div key={a.id} className="p-2 bg-gray-50 rounded text-xs flex items-start gap-2">
              <AlertCircle className={`w-3 h-3 mt-0.5 ${a.type === 'warning' ? 'text-yellow-600' : 'text-blue-600'}`} />
              <div className="flex-1">
                <p>{a.message}</p>
                <p className="text-gray-500 text-xs">{a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}