import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building, CheckSquare, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function BuildingDashboard() {
  const [searchParams] = useSearchParams();
  const buildingId = searchParams.get('id');
  
  const [building, setBuilding] = useState(null);
  const [stats, setStats] = useState({ tasks: 0, completed: 0, costs: 0, hours: 0 });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (buildingId) {
      loadBuildingData();
    }
  }, [buildingId]);

  const loadBuildingData = async () => {
    try {
      const [buildingData, allTasks, timeEntries] = await Promise.all([
        base44.entities.Building.list().then(list => list.find(b => b.id === buildingId)),
        base44.entities.Task.filter({ building_id: buildingId }),
        base44.entities.TimeEntry.filter({ building_id: buildingId })
      ]);

      setBuilding(buildingData);
      setTasks(allTasks.slice(0, 10));

      const completed = allTasks.filter(t => t.status === 'completed').length;
      const costs = allTasks.reduce((sum, t) => sum + (t.actual_cost || 0), 0);
      const hours = timeEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / 60;

      setStats({
        tasks: allTasks.length,
        completed,
        costs: Math.round(costs),
        hours: Math.round(hours * 10) / 10
      });
    } catch (error) {
      console.error('Failed to load building data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Lade Gebäude-Daten...</div>;
  }

  if (!building) {
    return <div className="p-8 text-center">Gebäude nicht gefunden</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Building className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold">{building.name}</h1>
          </div>
          <p className="text-gray-600">
            📍 {building.street} {building.house_number}, {building.zip} {building.city}
          </p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Aufgaben</p>
                  <p className="text-3xl font-bold">{stats.tasks}</p>
                </div>
                <CheckSquare className="w-10 h-10 text-indigo-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Erledigt</p>
                  <p className="text-3xl font-bold">{stats.completed}</p>
                </div>
                <CheckSquare className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Kosten</p>
                  <p className="text-3xl font-bold">{stats.costs}€</p>
                </div>
                <TrendingUp className="w-10 h-10 text-yellow-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Stunden</p>
                  <p className="text-3xl font-bold">{stats.hours}h</p>
                </div>
                <Clock className="w-10 h-10 text-blue-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>📋 Letzte Aufgaben</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      task.status === 'completed' ? 'bg-green-500' :
                      task.status === 'in_progress' ? 'bg-blue-500' :
                      'bg-gray-400'
                    }`} />
                    <div>
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-gray-600">{task.status}</p>
                    </div>
                  </div>
                  {task.actual_cost > 0 && (
                    <span className="font-semibold text-gray-900">{task.actual_cost}€</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}