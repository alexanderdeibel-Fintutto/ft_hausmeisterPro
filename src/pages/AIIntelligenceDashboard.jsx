import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AIIntelligenceDashboardComponent from '../components/ai/AIIntelligenceDashboard';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function AIIntelligenceDashboard() {
  const [selectedBuilding, setSelectedBuilding] = useState('');

  const { data: buildings, isLoading: loadingBuildings } = useQuery({
    queryKey: ['buildings'],
    queryFn: async () => {
      try {
        return await base44.entities.Building.list();
      } catch (err) {
        console.error('Failed to load buildings:', err);
        return [];
      }
    }
  });

  useEffect(() => {
    if (buildings && buildings.length > 0 && !selectedBuilding) {
      setSelectedBuilding(buildings[0].id);
    }
  }, [buildings, selectedBuilding]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🧠 AI Intelligence Center</h1>
          <p className="text-purple-200">Automatisierte Analysen & Optimierungen für Facility Management</p>
        </div>

        {/* Building Selector */}
        <Card className="mb-6 bg-slate-800 border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-white">Gebäude-Auswahl</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingBuildings ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <div className="flex gap-2 flex-wrap">
                {buildings?.map((building) => (
                  <button
                    key={building.id}
                    onClick={() => setSelectedBuilding(building.id)}
                    className={`px-4 py-2 rounded-lg transition-all ${
                      selectedBuilding === building.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                    }`}
                  >
                    {building.name}
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Features */}
        <div className="bg-slate-800 border border-purple-500/20 rounded-xl p-6">
          {selectedBuilding ? (
            <AIIntelligenceDashboardComponent buildingIdProp={selectedBuilding} />
          ) : (
            <div className="text-center py-8 text-gray-400">
              Wähle ein Gebäude, um AI-Features zu nutzen
            </div>
          )}
        </div>
      </div>
    </div>
  );
}