import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, CheckCircle, AlertCircle, TrendingUp, Users } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { useNavigate } from 'react-router-dom';
import ContextualHelp from '@/components/help/ContextualHelp';
import SmartSuggestions from '@/components/smartActions/SmartSuggestions';
import GuidedTask from '@/components/workflow/GuidedTask';
import LiveTeamSync from '@/components/realtime/LiveTeamSync';
import OwnerDashboard from '@/components/analytics/OwnerDashboard';

export default function HausmeisterProDashboard() {
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [stats, setStats] = useState({ tasksOpen: 0, tasksCompleted: 0, totalCosts: 0, teamMembers: 0 });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('staff');
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Get org from user
      const orgs = await base44.entities.Organization.list();
      if (orgs.length > 0) setOrg(orgs[0]);

      // Get tasks
      const taskList = await base44.entities.Task.list('-created_date', 10);
      setTasks(taskList || []);

      // Calculate stats
      const openTasks = (taskList || []).filter(t => t.status === 'open' || t.status === 'in_progress').length;
      const completedTasks = (taskList || []).filter(t => t.status === 'completed').length;
      const totalCosts = (taskList || []).reduce((sum, t) => sum + (t.actual_cost || 0), 0);

      setStats({
        tasksOpen: openTasks,
        tasksCompleted: completedTasks,
        totalCosts: totalCosts,
        teamMembers: 0
      });
    } catch (err) {
      console.error('Load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Lädt...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <ContextualHelp pageKey="dashboard" />
      {showGuide && <GuidedTask type="create_task" onComplete={() => setShowGuide(false)} />}
      
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">🏠 HausmeisterPro Dashboard</h1>
            <p className="text-gray-600 mt-1">Willkommen zurück! Hier ist, was heute wichtig ist.</p>
          </div>
          <Button onClick={() => setShowGuide(true)} className="bg-green-600">
            <Plus className="w-4 h-4 mr-2" />
            + Schnelle Aufgabe
          </Button>
        </div>

        {/* Live Team Activity */}
        <LiveTeamSync />

        {/* Smart Suggestions */}
        <SmartSuggestions userRole={userRole} />

        {/* Owner Analytics */}
        {userRole === 'owner' && <OwnerDashboard />}
        
        <div className="my-6" />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Offene Aufgaben</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <AlertCircle className="w-8 h-8 text-yellow-500 mr-4" />
                <span className="text-3xl font-bold">{stats.tasksOpen}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Abgeschlossen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <CheckCircle className="w-8 h-8 text-green-500 mr-4" />
                <span className="text-3xl font-bold">{stats.tasksCompleted}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Kosten (Monat)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <DollarSign className="w-8 h-8 text-blue-500 mr-4" />
                <span className="text-3xl font-bold">€{stats.totalCosts.toFixed(0)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Team</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <Clock className="w-8 h-8 text-purple-500 mr-4" />
                <span className="text-3xl font-bold">{stats.teamMembers}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Kürzliche Aufgaben</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                    <p className="text-sm text-gray-600">{task.description}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.status === 'completed' ? 'bg-green-100 text-green-800' :
                      task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {task.status}
                    </span>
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