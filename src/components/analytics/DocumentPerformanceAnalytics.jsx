import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, Zap } from 'lucide-react';

export default function DocumentPerformanceAnalytics() {
  const [typeData] = useState([
    { name: 'PDF', value: 45, color: '#ef4444' },
    { name: 'DOCX', value: 30, color: '#3b82f6' },
    { name: 'IMG', value: 15, color: '#10b981' },
    { name: 'OTHER', value: 10, color: '#f59e0b' }
  ]);

  const [performanceData] = useState([
    { name: 'Ladezeit', value: 1.2, target: 2.0, unit: 's' },
    { name: 'Verfügbarkeit', value: 99.8, target: 99.9, unit: '%' },
    { name: 'Durchsatz', value: 450, target: 500, unit: 'MB/s' }
  ]);

  const [topDocs] = useState([
    { title: 'Q4 Report.pdf', access: 245, size: 2.4, rating: 4.8 },
    { title: 'Invoice 2026.docx', access: 189, size: 1.1, rating: 4.6 },
    { title: 'Contract.pdf', access: 156, size: 3.2, rating: 4.7 },
    { title: 'Proposal.pptx', access: 132, size: 4.8, rating: 4.5 }
  ]);

  return (
    <div className="space-y-4">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {performanceData.map((metric, idx) => (
          <Card key={idx}>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-600">{metric.name}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {metric.value}{metric.unit}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Ziel: {metric.target}{metric.unit}</p>
                </div>
                {metric.value >= metric.target ? (
                  <Badge className="bg-green-100 text-green-800">✓</Badge>
                ) : (
                  <Badge className="bg-yellow-100 text-yellow-800">!</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Document Types Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Dokumenttypen</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name} ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Documents */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top Dokumente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {topDocs.map((doc, idx) => (
                <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
                  <div className="flex items-start justify-between mb-1">
                    <p className="font-medium text-gray-900 truncate">{doc.title}</p>
                    <Badge className="bg-blue-100 text-blue-800">{doc.access}x</Badge>
                  </div>
                  <div className="flex items-center justify-between text-gray-600">
                    <span>{doc.size}MB</span>
                    <span>⭐ {doc.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}