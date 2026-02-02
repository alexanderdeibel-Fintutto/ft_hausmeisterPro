import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, AlertCircle, XCircle, Loader2 } from 'lucide-react';

export default function SupabaseIntegrityTest() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const runTest = async () => {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const response = await base44.functions.invoke('supabaseIntegrityCheck');
      setResults(response.data);
    } catch (err) {
      setError(err?.message || 'Fehler beim Test');
      console.error('Test Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runTest();
  }, []);

  const StatusIcon = ({ status }) => {
    if (status === 'OK') return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    if (status === 'WARNING') return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    return <XCircle className="w-5 h-5 text-red-500" />;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Supabase Integrität Test</h1>
        <p className="text-gray-600">Teste alle Datenbankverbindungen, Entities und Datenintegrität</p>
      </div>

      <Button onClick={runTest} disabled={loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="animate-spin mr-2 w-4 h-4" />
            Teste läuft...
          </>
        ) : (
          'Integritätsprüfung starten'
        )}
      </Button>

      {error && (
        <Card className="border-red-500 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-700">
              <XCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {results && (
        <div className="space-y-4">
          {/* Overall Status */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Allgemeiner Status</CardTitle>
                <div className="flex items-center gap-2">
                  <StatusIcon status={results.status} />
                  <span className={`font-bold ${
                    results.status === 'SUCCESS' ? 'text-green-600' :
                    results.status === 'WARNING' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {results.status}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Getestet: {new Date(results.timestamp).toLocaleString('de-DE')}</p>
              <p className="text-sm text-gray-600">Benutzer: {results.user}</p>
            </CardContent>
          </Card>

          {/* Auth Check */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Authentifizierung</CardTitle>
                <StatusIcon status={results.checks.auth.status} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p>Email: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{results.checks.auth.user_email}</span></p>
                <p>Rolle: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{results.checks.auth.user_role}</span></p>
                <p>Authentifiziert: {results.checks.auth.is_authenticated ? '✓' : '✗'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Entities */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Entity Überblick</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(results.checks.entities).map(([entity, data]) => (
                  <div key={entity} className="p-3 border rounded">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">{entity}</span>
                      <StatusIcon status={data.status} />
                    </div>
                    <p className="text-sm text-gray-600">{data.record_count !== undefined ? `${data.record_count} Datensätze` : data.message}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Data Integrity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Datenintegrität</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(results.checks.data_integrity).map(([check, data]) => (
                <div key={check} className="flex items-start justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-semibold text-sm">{check}</p>
                    {data.count !== undefined && <p className="text-sm text-gray-600">{data.count} Einträge</p>}
                    {data.total_tracked_hours !== undefined && (
                      <>
                        <p className="text-sm text-gray-600">{data.count} Zeiteinträge</p>
                        <p className="text-sm text-gray-600">{data.total_tracked_hours}h erfasst</p>
                      </>
                    )}
                    {data.total_cost !== undefined && (
                      <>
                        <p className="text-sm text-gray-600">{data.count} Kosteneinträge</p>
                        <p className="text-sm text-gray-600">€{data.total_cost} Gesamtkosten</p>
                      </>
                    )}
                    {data.total_reports !== undefined && (
                      <>
                        <p className="text-sm text-gray-600">{data.total_reports} Reports</p>
                        <p className="text-sm text-gray-600">{data.scheduled_reports} geplante Reports</p>
                      </>
                    )}
                  </div>
                  <StatusIcon status={data.status} />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Dependencies */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Abhängigkeitsprüfung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(results.checks.dependencies).map(([check, data]) => (
                <div key={check} className="flex items-start justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-semibold text-sm">{check}</p>
                    {data.has_cycles !== undefined && (
                      <p className="text-sm text-gray-600">Zirkularabhängigkeiten: {data.has_cycles ? 'GEFUNDEN ⚠️' : 'Keine'}</p>
                    )}
                    {data.count !== undefined && (
                      <p className="text-sm text-gray-600">Fehlerhafte Links: {data.count}</p>
                    )}
                    {data.total_tasks_checked !== undefined && (
                      <p className="text-sm text-gray-600">{data.total_tasks_checked} Tasks geprüft</p>
                    )}
                  </div>
                  <StatusIcon status={data.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}