import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { History, Clock, User } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

export default function VersionHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntity, setSelectedEntity] = useState('CaseStatus');

  useEffect(() => {
    loadHistory();
  }, [selectedEntity]);

  const loadHistory = async () => {
    try {
      const versions = await base44.entities.VersionHistory.filter(
        { entity_type: selectedEntity },
        '-created_date',
        50
      );
      setHistory(versions || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const changeTypeColors = {
    created: 'bg-green-100 text-green-800',
    updated: 'bg-blue-100 text-blue-800',
    deleted: 'bg-red-100 text-red-800',
    restored: 'bg-purple-100 text-purple-800'
  };

  if (loading) return <div>Lädt...</div>;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            <History className="w-8 h-8" />
            Versionshistorie
          </h1>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Entitätstyp
            </label>
            <select
              value={selectedEntity}
              onChange={(e) => setSelectedEntity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="CaseStatus">Fälle</option>
              <option value="Document">Dokumente</option>
              <option value="Appointment">Termine</option>
              <option value="CaseComment">Kommentare</option>
            </select>
          </div>

          <div className="space-y-3">
            {history.map((version, i) => (
              <Card key={version.id}>
                <CardContent className="pt-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <Clock className="w-5 h-5 text-gray-400 mt-1" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${changeTypeColors[version.change_type]}`}>
                          Version {version.version_number} • {version.change_type.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-sm text-gray-700 font-medium">
                        {version.change_summary || `${version.change_type} by ${version.user_email}`}
                      </p>

                      <div className="mt-2 flex items-center gap-4 text-xs text-gray-600">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {version.user_email}
                        </span>
                        <span>{new Date(version.created_date).toLocaleString('de-DE')}</span>
                      </div>

                      {version.changes && Object.keys(version.changes).length > 0 && (
                        <div className="mt-3 p-2 bg-gray-50 rounded text-xs font-mono text-gray-600">
                          {Object.entries(version.changes).slice(0, 3).map(([key, val]) => (
                            <div key={key}>
                              <span className="text-gray-700">{key}:</span> {JSON.stringify(val)}
                            </div>
                          ))}
                          {Object.keys(version.changes).length > 3 && (
                            <div className="text-gray-500">... und {Object.keys(version.changes).length - 3} weitere</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {history.length === 0 && (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Versionshistorie vorhanden</p>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}