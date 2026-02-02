import React, { useState, useEffect } from 'react';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Wrench, MessageSquare, Plus, Clock, CheckCircle, AlertCircle, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import MaintenanceRequestForm from '../components/tenant/MaintenanceRequestForm';
import TenantTaskList from '../components/tenant/TenantTaskList';
import TenantCommunication from '../components/tenant/TenantCommunication';
import DocumentManager from '../components/documents/DocumentManager.jsx';

export default function TenantPortal() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [unit, setUnit] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    open: 0,
    in_progress: 0,
    completed: 0
  });

  useEffect(() => {
    loadTenantData();
  }, [user?.email]);

  const loadTenantData = async () => {
    try {
      setLoading(true);

      // Lade Tenant-Informationen
      const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .select('*, unit:units(*)')
        .eq('email', user.email)
        .maybeSingle();

      if (tenantError && tenantError.code !== 'PGRST116') throw tenantError;

      if (tenant?.unit) {
        setUnit(tenant.unit);
        loadTaskStats(tenant.unit.id);
      }
    } catch (error) {
      console.error('Error loading tenant data:', error);
      toast.error('Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  };

  const loadTaskStats = async (unitId) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('status')
        .eq('unit_id', unitId);

      if (error) throw error;

      const newStats = {
        open: data.filter(t => t.status === 'open').length,
        in_progress: data.filter(t => t.status === 'in_progress').length,
        completed: data.filter(t => t.status === 'completed').length
      };

      setStats(newStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Wird geladen...</div>
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <p className="text-gray-600 mb-4">Keine Wohneinheit gefunden</p>
          <p className="text-sm text-gray-500">Bitte kontaktieren Sie den Hausmeister</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 pb-20">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Mieterwartungsportal</h1>
            <p className="text-gray-600">
              {unit.unit_number && `Wohnung ${unit.unit_number}`}
              {unit.building && ` • ${unit.building}`}
            </p>
          </div>
          <Link to={createPageUrl('TenantKnowledgeBase')}>
            <Button variant="outline" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Wissensdatenbank</span>
              <span className="sm:hidden">FAQ</span>
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Offen</p>
                <p className="text-2xl font-bold text-blue-900">{stats.open}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-blue-600 opacity-30" />
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">In Arbeit</p>
                <p className="text-2xl font-bold text-amber-900">{stats.in_progress}</p>
              </div>
              <Clock className="w-8 h-8 text-amber-600 opacity-30" />
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Erledigt</p>
                <p className="text-2xl font-bold text-green-900">{stats.completed}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 opacity-30" />
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="requests" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-gray-200">
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              <span className="hidden sm:inline">Anfragen</span>
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Aufgaben</span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Nachrichten</span>
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Dokumente</span>
            </TabsTrigger>
          </TabsList>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Wartungsanfragen</h2>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Neue Anfrage
              </Button>
            </div>

            {showForm && (
              <MaintenanceRequestForm
                unitId={unit.id}
                onSuccess={() => {
                  setShowForm(false);
                  loadTenantData();
                }}
              />
            )}

            <TenantTaskList unitId={unit.id} />
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Meine Aufgaben</h2>
            <TenantTaskList
              unitId={unit.id}
              filter={{ status: ['in_progress', 'waiting', 'open'] }}
            />
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Kommunikation mit Hausmeister</h2>
            <TenantCommunication unitId={unit.id} tenantEmail={user.email} />
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-4">
            <DocumentManager unitId={unit.id} orgId={unit.org_id} currentUserEmail={user.email} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}