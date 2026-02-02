import React from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, DollarSign, CheckCircle, Activity } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function BudgetHistoryViewer({ projectId, phaseId }) {
  const { data: history = [] } = useQuery({
    queryKey: ['budgetHistory', projectId, phaseId],
    queryFn: () => {
      const filter = { project_id: projectId };
      if (phaseId) filter.phase_id = phaseId;
      return base44.entities.BudgetHistory.filter(filter, '-created_date');
    }
  });

  const changeTypeConfig = {
    initial: { label: 'Initialisierung', color: 'bg-gray-100 text-gray-700', icon: DollarSign },
    increase: { label: 'Erhöhung', color: 'bg-green-100 text-green-700', icon: TrendingUp },
    decrease: { label: 'Reduzierung', color: 'bg-orange-100 text-orange-700', icon: TrendingDown },
    spent: { label: 'Ausgabe', color: 'bg-red-100 text-red-700', icon: Activity },
    approval: { label: 'Freigabe', color: 'bg-blue-100 text-blue-700', icon: CheckCircle }
  };

  // Daten für Chart vorbereiten
  const chartData = history
    .slice()
    .reverse()
    .map((entry, index) => ({
      date: format(new Date(entry.created_date), 'dd.MM.', { locale: de }),
      budget: entry.new_amount,
      change: entry.change_amount
    }));

  const totalChanges = history.reduce((acc, entry) => {
    const type = entry.change_type;
    if (!acc[type]) acc[type] = { count: 0, total: 0 };
    acc[type].count++;
    acc[type].total += Math.abs(entry.change_amount);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Budgetverlauf</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => `${value.toFixed(2)} €`}
                  labelFormatter={(label) => `Datum: ${label}`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="budget" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Budget"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-600 py-8">Noch keine Budgetänderungen</p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Object.entries(changeTypeConfig).map(([type, config]) => {
          const data = totalChanges[type];
          const Icon = config.icon;
          return (
            <Card key={type}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-gray-600" />
                  <p className="text-xs text-gray-600">{config.label}</p>
                </div>
                <p className="text-lg font-bold">{data?.count || 0}</p>
                {data && (
                  <p className="text-xs text-gray-600">{data.total.toFixed(2)} €</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Änderungshistorie</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {history.map(entry => {
              const config = changeTypeConfig[entry.change_type];
              const Icon = config.icon;
              return (
                <div key={entry.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                  <div className={`p-2 rounded ${config.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <Badge className={config.color}>{config.label}</Badge>
                        <p className="text-sm font-semibold mt-1">
                          {entry.previous_amount?.toFixed(2) || '0.00'} € → {entry.new_amount.toFixed(2)} €
                          <span className={`ml-2 ${entry.change_amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ({entry.change_amount >= 0 ? '+' : ''}{entry.change_amount.toFixed(2)} €)
                          </span>
                        </p>
                      </div>
                      <p className="text-xs text-gray-500">
                        {format(new Date(entry.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                      </p>
                    </div>
                    <p className="text-sm text-gray-600">{entry.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">Von: {entry.changed_by_email}</p>
                  </div>
                </div>
              );
            })}
          </div>
          {history.length === 0 && (
            <p className="text-center text-gray-600 py-8">Keine Änderungen vorhanden</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}