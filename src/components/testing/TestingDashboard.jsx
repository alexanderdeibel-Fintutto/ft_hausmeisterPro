import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function TestingDashboard() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [testType, setTestType] = useState('all');

  const handleRunTests = async () => {
    setRunning(true);
    try {
      const { data } = await base44.functions.invoke('testRunner', { testType });
      setResults(data);
      toast.success(data.summary.success ? 'Alle Tests bestanden ✓' : `${data.summary.failed} Tests fehlgeschlagen`);
    } catch (err) {
      toast.error('Test-Fehler: ' + err.message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Test Runner</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <select
            value={testType}
            onChange={(e) => setTestType(e.target.value)}
            className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
          >
            <option value="all">Alle Tests</option>
            <option value="health">Health Check</option>
            <option value="database">Datenbank</option>
            <option value="integrations">Integrationen</option>
            <option value="performance">Performance</option>
          </select>
          <Button onClick={handleRunTests} disabled={running} className="w-full gap-2">
            {running ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Läuft...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Tests starten
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center justify-between">
              <span>Ergebnisse</span>
              <Badge className={results.summary.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                {results.summary.passed}/{results.summary.total}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {results.tests.map((test, idx) => (
              <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{test.name}</span>
                  {test.status === 'passed' ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : test.status === 'failed' ? (
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  ) : (
                    <Badge variant="outline">Ready</Badge>
                  )}
                </div>
                {test.details && <p className="text-gray-600 text-xs mt-1">{test.details}</p>}
                {test.error && <p className="text-red-600 text-xs mt-1">Error: {test.error}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}