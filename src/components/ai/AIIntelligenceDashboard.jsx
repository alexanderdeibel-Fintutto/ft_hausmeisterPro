import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Zap, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AIIntelligenceDashboard({ buildingIdProp = '' }) {
  const [activeFeature, setActiveFeature] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [buildingId, setBuildingId] = useState(buildingIdProp);

  const features = [
    {
      id: 'task_generator',
      name: '🤖 Task Generator',
      description: 'Generiere intelligente Aufgaben aus Beschreibung',
      icon: '✨'
    },
    {
      id: 'risk_analyzer',
      name: '⚠️ Risk Analyzer',
      description: 'Analysiere Sicherheitsrisiken von Aufgaben',
      icon: '🔍'
    },
    {
      id: 'task_prioritizer',
      name: '⬆️ Task Prioritizer',
      description: 'Intelligente Prioritäts-Optimierung',
      icon: '📊'
    },
    {
      id: 'resource_allocator',
      name: '👥 Resource Allocator',
      description: 'Optimale Team-Zuteilung',
      icon: '🎯'
    },
    {
      id: 'roadmap_generator',
      name: '🗺️ Roadmap Generator',
      description: 'Erstelle Instandhaltungs-Roadmap',
      icon: '📅'
    }
  ];

  const handleFeatureClick = (featureId) => {
    setActiveFeature(activeFeature === featureId ? null : featureId);
    setResults(null);
  };

  const runFeature = async () => {
    setLoading(true);
    try {
      let response;

      switch(activeFeature) {
        case 'task_generator':
          response = await base44.functions.invoke('aiTaskGenerator', {
            description: 'Regelmäßige Wartung der Heizungsanlage durchführen',
            building_id: buildingId
          });
          break;

        case 'task_prioritizer':
          const tasks = await base44.entities.Task.filter({
            building_id: buildingId,
            status: 'open'
          });
          response = await base44.functions.invoke('aiTaskPrioritizer', {
            tasks: tasks?.slice(0, 5) || []
          });
          break;

        case 'resource_allocator':
          const openTasks = await base44.entities.Task.filter({
            building_id: buildingId,
            status: 'open'
          });
          response = await base44.functions.invoke('aiResourceAllocator', {
            building_id: buildingId,
            open_tasks: openTasks || []
          });
          break;

        case 'roadmap_generator':
          response = await base44.functions.invoke('aiRoadmapGenerator', {
            building_id: buildingId,
            timeframe_weeks: 12
          });
          break;

        default:
          return;
      }

      setResults(response.data);
    } catch (error) {
      setResults({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => handleFeatureClick(feature.id)}
            className={`p-4 rounded-lg text-left transition-all ${
              activeFeature === feature.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
                : 'bg-slate-700 text-gray-200 hover:bg-slate-600'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-lg">{feature.icon}</span>
              {activeFeature === feature.id && <span className="text-xs bg-blue-700 px-2 py-1 rounded">Aktiv</span>}
            </div>
            <div className="font-semibold text-sm">{feature.name}</div>
            <p className={`text-xs mt-1 ${activeFeature === feature.id ? 'text-blue-100' : 'text-gray-400'}`}>
              {feature.description}
            </p>
          </button>
        ))}
      </div>

      {/* Action Button */}
      {activeFeature && (
        <div className="flex gap-2">
          <Button 
            onClick={runFeature} 
            disabled={!buildingId || loading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : '▶️'}
            Ausführen
          </Button>
          <Button 
            onClick={() => { setActiveFeature(null); setResults(null); }}
            variant="outline"
          >
            ✕ Abbrechen
          </Button>
        </div>
      )}

      {/* Results */}
      {results && (
        <Card className={results.error ? 'border-red-500 bg-red-950' : 'border-green-500 bg-slate-700'}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${results.error ? 'text-red-400' : 'text-green-400'}`}>
              {results.error ? (
                <>
                  <AlertCircle className="w-5 h-5" />
                  Fehler
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Ergebnisse
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {results.error ? (
              <p className="text-red-300 text-sm">{results.error}</p>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto text-gray-200">
                {activeFeature === 'task_prioritizer' && results.prioritization && (
                  <div className="space-y-2">
                    {results.prioritization.map((task, idx) => (
                      <div key={idx} className="p-3 bg-slate-600 rounded border border-slate-500">
                        <div className="flex justify-between mb-1">
                          <span className="font-medium text-sm text-white">{task.title}</span>
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            task.new_priority === 'urgent' ? 'bg-red-600 text-red-100' :
                            task.new_priority === 'high' ? 'bg-orange-600 text-orange-100' :
                            task.new_priority === 'normal' ? 'bg-blue-600 text-blue-100' :
                            'bg-gray-600 text-gray-100'
                          }`}>
                            {task.new_priority.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-300">{task.reasoning}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeFeature === 'resource_allocator' && results.allocations && (
                  <div className="space-y-2">
                    {results.allocations.map((alloc, idx) => (
                      <div key={idx} className="p-3 bg-slate-600 rounded border border-purple-500/30">
                        <div className="flex justify-between mb-1">
                          <span className="font-medium text-sm text-white">{alloc.task_title}</span>
                          <span className="text-xs font-bold text-purple-300">→ {alloc.assigned_to}</span>
                        </div>
                        <p className="text-xs text-gray-300">{alloc.reason}</p>
                        <div className="mt-2 flex gap-2">
                          <span className="text-xs bg-slate-700 px-2 py-1 rounded text-purple-300">Konfidenz: {(alloc.confidence * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeFeature === 'roadmap_generator' && results.roadmap && (
                  <div className="space-y-2">
                    {results.roadmap.map((week, idx) => (
                      <div key={idx} className="p-3 bg-slate-600 rounded border border-indigo-500/30">
                        <div className="font-medium text-sm mb-2 text-indigo-300">📅 Woche {week.week}: {week.phase}</div>
                        <ul className="text-xs text-gray-300 space-y-1 mb-2">
                          {week.tasks?.map((task, i) => (
                            <li key={i}>• {task}</li>
                          ))}
                        </ul>
                        <div className="flex gap-2 text-xs">
                          <span className="bg-slate-700 px-2 py-1 rounded text-indigo-300">€{week.budget_estimate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {results.cost_eur && (
                  <div className="p-3 bg-slate-600 rounded border-l-4 border-yellow-500 text-xs text-yellow-200">
                    💰 Kosten dieser Analyse: €{results.cost_eur.toFixed(4)}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}