/**
 * Read-Only Portal für Auftraggeber (Vermieter/Verwaltungen)
 * Sehen die Arbeit des Hausmeisters
 */

import { useState, useEffect } from 'react';
import { useAccess } from '../components/hooks/useAccess';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { supabase } from '../components/services/supabase';
import { 
  Eye, Clock, ClipboardList, FileText, 
  Gauge, Calendar, Building2, Download
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CustomerPortal() {
  const { accessType, hausmeisterOrgs, viewOnly } = useAccess();
  const [activeOrg, setActiveOrg] = useState(null);
  const [timeEntries, setTimeEntries] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [protocols, setProtocols] = useState([]);
  const [loading, setLoading] = useState(true);

  // Prüfen ob wirklich Kunde
  if (accessType !== 'customer_viewer' || !viewOnly) {
    return (
      <div className="p-6 text-center">
        <p>Dieser Bereich ist nur für Auftraggeber zugänglich.</p>
      </div>
    );
  }

  useEffect(() => {
    if (hausmeisterOrgs?.length > 0) {
      setActiveOrg(hausmeisterOrgs[0]);
      loadData(hausmeisterOrgs[0].id);
    }
  }, [hausmeisterOrgs]);

  async function loadData(orgId) {
    setLoading(true);
    try {
      // Zeiterfassung laden
      const { data: times } = await supabase
        .from('time_entries')
        .select('*')
        .eq('org_id', orgId)
        .order('entry_date', { ascending: false })
        .limit(50);
      setTimeEntries(times || []);

      // Aufgaben laden
      const { data: taskData } = await supabase
        .from('maintenance_tasks')
        .select('*')
        .eq('org_id', orgId)
        .order('updated_at', { ascending: false })
        .limit(50);
      setTasks(taskData || []);

      // Protokolle laden (falls vorhanden)
      const { data: protocolData } = await supabase
        .from('protocols')
        .select('*')
        .eq('org_id', orgId)
        .order('created_at', { ascending: false })
        .limit(50);
      setProtocols(protocolData || []);

    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeatureGate requiredTier="pro" featureName="Auftraggeber-Portal">
      <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <Eye className="h-8 w-8" />
            <div>
              <h1 className="text-xl font-bold">Auftraggeber-Portal</h1>
              <p className="text-green-100 text-sm">
                Übersicht der Hausmeister-Tätigkeiten
              </p>
            </div>
          </div>

          {/* Org-Selector wenn mehrere */}
          {hausmeisterOrgs?.length > 1 && (
            <div className="mt-4 flex gap-2">
              {hausmeisterOrgs.map((org) => (
                <button
                  key={org.id}
                  onClick={() => {
                    setActiveOrg(org);
                    loadData(org.id);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm ${
                    activeOrg?.id === org.id
                      ? 'bg-white text-green-700'
                      : 'bg-green-500 text-white hover:bg-green-400'
                  }`}
                >
                  {org.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6">
        {loading ? (
          <div className="text-center py-12">Wird geladen...</div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Zeiterfassung */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  Zeiterfassung
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {timeEntries.length > 0 ? (
                    timeEntries.map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center py-2 border-b last:border-0">
                        <div>
                          <p className="font-medium text-sm">{entry.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(entry.entry_date).toLocaleDateString('de-DE')}
                          </p>
                        </div>
                        <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                          {Math.floor(entry.duration_minutes / 60)}h {entry.duration_minutes % 60}m
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">Keine Einträge</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Aufgaben */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-green-600" />
                  Aufgaben
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {tasks.length > 0 ? (
                    tasks.map((task) => (
                      <div key={task.id} className="flex justify-between items-center py-2 border-b last:border-0">
                        <div>
                          <p className="font-medium text-sm">{task.title}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(task.updated_at || task.created_at).toLocaleDateString('de-DE')}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.status === 'completed' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {task.status === 'completed' ? 'Erledigt' : 'Offen'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">Keine Aufgaben</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Protokolle */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-purple-600" />
                  Protokolle & Dokumentation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {protocols.length > 0 ? (
                    protocols.map((protocol) => (
                      <div key={protocol.id} className="border rounded-lg p-4 hover:bg-gray-50">
                        <p className="font-medium text-sm">{protocol.title}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(protocol.created_at).toLocaleDateString('de-DE')}
                        </p>
                        {protocol.pdf_url && (
                          <a 
                            href={protocol.pdf_url} 
                            target="_blank"
                            className="text-blue-600 text-xs flex items-center gap-1 mt-2"
                          >
                            <Download className="h-3 w-3" />
                            PDF herunterladen
                          </a>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm col-span-full">Keine Protokolle</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Footer Hint */}
      <div className="bg-blue-50 border-t border-blue-100 p-4 text-center mt-8">
        <p className="text-blue-800 text-sm">
          💡 <strong>Tipp:</strong> Sie möchten Ihre Immobilien selbst digital verwalten?
          <a href="https://vermietify.de" className="ml-1 underline">
            Entdecken Sie Vermietify →
          </a>
        </p>
      </div>
      </div>
    </FeatureGate>
  );
}