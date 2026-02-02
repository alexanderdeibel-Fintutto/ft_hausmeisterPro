import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, TrendingUp, AlertTriangle, Clock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function SmartTaskPrioritizer({ tasks, onPrioritize }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const analyzePriorities = async () => {
    setAnalyzing(true);
    try {
      const taskList = tasks.map(t => ({
        id: t.id,
        title: t.title,
        priority: t.priority,
        due_date: t.due_date,
        status: t.status,
        estimated_duration: t.estimated_duration_minutes
      }));

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere diese Aufgaben und priorisiere sie nach Dringlichkeit. Berücksichtige Fristen, Status und Dauer. Gib konkrete Empfehlungen:

${JSON.stringify(taskList, null, 2)}

Für jede Aufgabe: welche Priorität (urgent/high/normal/low) und warum?`,
        response_json_schema: {
          type: 'object',
          properties: {
            priorities: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  task_id: { type: 'string' },
                  suggested_priority: { type: 'string' },
                  reason: { type: 'string' },
                  should_start_now: { type: 'boolean' }
                }
              }
            }
          }
        }
      });

      setSuggestions(result.priorities);
      toast.success('✅ KI-Analyse abgeschlossen');
    } catch (error) {
      toast.error('Analyse fehlgeschlagen');
    } finally {
      setAnalyzing(false);
    }
  };

  const applyPriority = async (taskId, priority) => {
    try {
      await base44.entities.Task.update(taskId, { priority });
      toast.success('Priorität aktualisiert');
      setSuggestions(suggestions.filter(s => s.task_id !== taskId));
    } catch (error) {
      toast.error('Update fehlgeschlagen');
    }
  };

  const priorityColors = {
    urgent: 'bg-red-100 border-red-500 text-red-900',
    high: 'bg-orange-100 border-orange-500 text-orange-900',
    normal: 'bg-blue-100 border-blue-500 text-blue-900',
    low: 'bg-gray-100 border-gray-500 text-gray-900'
  };

  const priorityIcons = {
    urgent: AlertTriangle,
    high: TrendingUp,
    normal: Clock,
    low: Clock
  };

  return (
    <div className="space-y-4">
      <Button
        onClick={analyzePriorities}
        disabled={analyzing || tasks.length === 0}
        className="w-full bg-purple-600"
      >
        <Zap className="w-4 h-4 mr-2" />
        {analyzing ? 'KI analysiert...' : '🤖 Smart Priorisierung'}
      </Button>

      {suggestions.length > 0 && (
        <Card className="border-l-4 border-l-purple-500">
          <div className="p-4">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-600" />
              KI-Empfehlungen
            </h4>
            <div className="space-y-3">
              {suggestions.map(suggestion => {
                const task = tasks.find(t => t.id === suggestion.task_id);
                const Icon = priorityIcons[suggestion.suggested_priority];
                
                return (
                  <div
                    key={suggestion.task_id}
                    className={`p-3 rounded-lg border-2 ${priorityColors[suggestion.suggested_priority]}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start gap-2 flex-1">
                        <Icon className="w-5 h-5 mt-0.5" />
                        <div>
                          <p className="font-semibold">{task?.title}</p>
                          <p className="text-sm mt-1">{suggestion.reason}</p>
                          {suggestion.should_start_now && (
                            <span className="inline-block mt-2 px-2 py-1 bg-red-500 text-white text-xs rounded-full font-semibold">
                              🚨 JETZT STARTEN
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => applyPriority(task.id, suggestion.suggested_priority)}
                      >
                        Anwenden
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}