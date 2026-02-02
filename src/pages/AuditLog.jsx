import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, Edit, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';

const actionIcons = {
  create: Plus,
  update: Edit,
  delete: Trash2,
  view: Eye
};

const actionColors = {
  create: 'bg-green-100 text-green-800',
  update: 'bg-blue-100 text-blue-800',
  delete: 'bg-red-100 text-red-800',
  view: 'bg-gray-100 text-gray-800'
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const allLogs = await base44.entities.AuditLog.list('-created_date', 100);
      setLogs(allLogs || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.action === filter);

  if (loading) return <div>Lädt...</div>;

  return (
    <AuthGuard>
      <FeatureGate requiredTier="pro" featureName="Audit Log">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Audit Log</h1>

          <div className="mb-6 flex gap-2">
            {['all', 'create', 'update', 'delete', 'view'].map(action => (
              <button
                key={action}
                onClick={() => setFilter(action)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  filter === action
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {action === 'all' ? 'Alle' : action.charAt(0).toUpperCase() + action.slice(1)}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredLogs.map(log => {
              const Icon = actionIcons[log.action];
              return (
                <Card key={log.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded ${actionColors[log.action]}`}>
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-900">
                            {log.entity_type} {log.action === 'create' ? 'erstellt' : log.action === 'update' ? 'aktualisiert' : log.action === 'delete' ? 'gelöscht' : 'angesehen'}
                          </p>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${actionColors[log.action]}`}>
                            {log.action.toUpperCase()}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600">
                          von {log.user_email}
                        </p>

                        {log.action === 'update' && log.new_values && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600 font-mono">
                            {Object.entries(log.new_values).map(([key, val]) => (
                              <div key={key}>{key}: {JSON.stringify(val)}</div>
                            )).slice(0, 2)}
                          </div>
                        )}

                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(log.created_date).toLocaleString('de-DE')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredLogs.length === 0 && (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Einträge gefunden</p>
            </Card>
          )}
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}