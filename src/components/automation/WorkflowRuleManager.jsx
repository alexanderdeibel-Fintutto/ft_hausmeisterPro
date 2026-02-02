import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Toggle } from '@/components/ui/toggle';
import { Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function WorkflowRuleManager() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await base44.entities.WorkflowRule.list();
      setRules(data);
    } catch (error) {
      console.error('Failed to load rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRule = async (ruleId, currentState) => {
    try {
      await base44.entities.WorkflowRule.update(ruleId, {
        enabled: !currentState
      });
      await loadRules();
    } catch (error) {
      console.error('Failed to toggle rule:', error);
    }
  };

  const handleDeleteRule = async (ruleId) => {
    if (!confirm('Diese Regel wirklich löschen?')) return;

    try {
      await base44.entities.WorkflowRule.delete(ruleId);
      await loadRules();
    } catch (error) {
      console.error('Failed to delete rule:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Wird geladen...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Workflow-Regeln ({rules.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rules.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            Keine Regeln definiert
          </p>
        ) : (
          rules.map(rule => (
            <div
              key={rule.id}
              className="p-3 border rounded-lg flex items-center justify-between hover:bg-gray-50"
            >
              <div className="flex-1">
                <p className="font-medium text-sm">{rule.name}</p>
                <p className="text-xs text-gray-600">
                  {rule.condition} → {rule.action}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Toggle
                  pressed={rule.enabled}
                  onPressedChange={() => handleToggleRule(rule.id, rule.enabled)}
                  className="text-xs"
                >
                  {rule.enabled ? 'An' : 'Aus'}
                </Toggle>

                <button
                  onClick={() => handleDeleteRule(rule.id)}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}