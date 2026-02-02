import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function PredictiveActions({ entityType = 'tasks', limit = 5 }) {
  const [actions, setActions] = useState([]);
  const [executed, setExecuted] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadActions = async () => {
      setLoading(true);
      try {
        const { data } = await base44.functions.invoke('suggestPredictiveActions', {
          entityType,
          limit
        });
        setActions(data?.actions || []);
      } catch (err) {
        console.error('Failed to load predictive actions:', err);
      } finally {
        setLoading(false);
      }
    };

    loadActions();
  }, [entityType, limit]);

  const handleExecute = async (action) => {
    try {
      await base44.functions.invoke('executePredictiveAction', {
        actionId: action.id,
        actionType: action.type
      });
      setExecuted(prev => [...prev, action.id]);
      setActions(prev => prev.filter(a => a.id !== action.id));
    } catch (err) {
      console.error('Failed to execute action:', err);
    }
  };

  return (
    <Card className="card-interactive">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-500" />
          Suggested Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {actions.length === 0 ? (
            <p className="text-sm text-gray-500">Keine Vorschläge vorhanden</p>
          ) : (
            actions.map(action => (
              <div
                key={action.id}
                className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg flex items-center justify-between"
              >
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-900 dark:text-white">
                    {action.title}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                    {action.reason}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleExecute(action)}
                  className="ml-3 flex-shrink-0"
                >
                  <Check className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
          {executed.length > 0 && (
            <p className="text-xs text-green-600 mt-3">
              ✓ {executed.length} Aktion(en) ausgeführt
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}