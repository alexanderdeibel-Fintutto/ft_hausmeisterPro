import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function InsightsPanel({ dataType = 'tasks', timeRange = '30d' }) {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadInsights = async () => {
      setLoading(true);
      try {
        const { data } = await base44.functions.invoke('generateAIInsights', {
          dataType,
          timeRange
        });
        setInsights(data?.insights || []);
      } catch (err) {
        console.error('Failed to load insights:', err);
      } finally {
        setLoading(false);
      }
    };

    loadInsights();
  }, [dataType, timeRange]);

  if (loading) return <div className="animate-pulse h-48 bg-gray-200 rounded" />;

  return (
    <Card className="card-interactive">
      <CardHeader>
        <CardTitle>AI Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights.map((insight, idx) => (
            <div key={idx} className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
              <div className="flex items-start gap-3">
                {insight.type === 'warning' && (
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                )}
                {insight.type === 'positive' && (
                  <TrendingUp className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                )}
                {insight.type === 'negative' && (
                  <TrendingDown className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                )}

                <div className="flex-1">
                  <p className="font-semibold text-sm">{insight.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {insight.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      {insight.metric}
                    </Badge>
                    {insight.impact && (
                      <span className={`text-xs font-semibold ${
                        insight.impact.startsWith('+') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {insight.impact}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}