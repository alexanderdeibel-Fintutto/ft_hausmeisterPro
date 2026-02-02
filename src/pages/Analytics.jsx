import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeft, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import useAuth from '../components/useAuth';
import RoleGuard from '../components/RoleGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { getUserOrgs } from '../components/services/supabase';
import { getTasksByOrg } from '../components/services/hausmeister';

export default function Analytics() {
  const navigate = useNavigate();
  const { user, supabaseProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [orgs, setOrgs] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadOrgs();
  }, [user]);

  const loadOrgs = async () => {
    if (!user) return;
    try {
      const userOrgs = await getUserOrgs();
      setOrgs(userOrgs);
      if (userOrgs.length > 0) {
        setSelectedOrg(userOrgs[0]);
        await loadStats(userOrgs[0].id);
      }
    } catch (error) {
      console.error('Fehler beim Laden der Orgs:', error);
    }
  };

  const loadStats = async (orgId) => {
    if (!user) return;
    setLoading(true);
    try {
      const tasks = await getTasksByOrg(user.id, orgId);
      
      const statData = {
        totalTasks: tasks.length,
        openTasks: tasks.filter(t => t.status === 'offen').length,
        inProgress: tasks.filter(t => t.status === 'in_arbeit').length,
        completed: tasks.filter(t => t.status === 'abgeschlossen').length,
        highPriority: tasks.filter(t => t.priority === 'high').length,
        overdue: tasks.filter(t => new Date(t.due_date) < new Date() && t.status !== 'abgeschlossen').length
      };

      // Prioritäts-Verteilung
      const priorityData = [
        { name: 'Niedrig', value: tasks.filter(t => t.priority === 'low').length },
        { name: 'Mittel', value: tasks.filter(t => t.priority === 'medium').length },
        { name: 'Hoch', value: tasks.filter(t => t.priority === 'high').length }
      ];

      // Status-Verteilung
      const statusData = [
        { name: 'Offen', value: statData.openTasks },
        { name: 'In Arbeit', value: statData.inProgress },
        { name: 'Abgeschlossen', value: statData.completed }
      ];

      setStats({ ...statData, priorityData, statusData });
    } catch (error) {
      console.error('Fehler beim Laden der Stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrgChange = (orgId) => {
    const org = orgs.find(o => o.id === orgId);
    setSelectedOrg(org);
    loadStats(orgId);
  };

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  return (
    <RoleGuard requiredRole="manager">
      <FeatureGate requiredTier="pro" featureName="Organization Analytics">
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/HausmeisterDashboard')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Zurück zum Dashboard
            </button>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-2">Übersicht über deine Aufgaben und Metriken</p>
          </div>

          {/* Org Selector */}
          {orgs.length > 1 && (
            <div className="mb-6">
              <select
                value={selectedOrg?.id || ''}
                onChange={(e) => handleOrgChange(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {orgs.map(org => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : stats ? (
            <>
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Gesamte Tasks</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalTasks}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Offen</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.openTasks}</p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Abgeschlossen</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.completed}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Überfällig</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.overdue}</p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-red-500" />
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Status Distribution */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Status-Verteilung</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={stats.statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {COLORS.map((color, index) => (
                          <Cell key={`cell-${index}`} fill={color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Priority Distribution */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Prioritäts-Verteilung</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={stats.priorityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">Keine Daten verfügbar</p>
            </div>
          )}
          </div>
          </div>
          </FeatureGate>
          </RoleGuard>
          );
          }