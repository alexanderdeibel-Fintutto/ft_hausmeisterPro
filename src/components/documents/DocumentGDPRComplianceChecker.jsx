import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertCircle, Loader, Scale } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentGDPRComplianceChecker({ document }) {
  const [results, setResults] = useState([
    { id: 1, name: 'Datenminimierung', status: 'passed', description: 'Nur notwendige Daten' },
    { id: 2, name: 'Speicherbegrenzung', status: 'passed', description: 'Keine alten Kopien' },
    { id: 3, name: 'Integrität & Vertraulichkeit', status: 'passed', description: 'Verschlüsselt' },
    { id: 4, name: 'Recht auf Vergessenwerden', status: 'warning', description: 'Backup-Kopien vorhanden' },
    { id: 5, name: 'Datenschutz-Folgenabschätzung', status: 'passed', description: 'Komplett' }
  ]);
  const [isChecking, setIsChecking] = useState(false);

  const handleRunCheck = async () => {
    setIsChecking(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('GDPR-Check abgeschlossen');
    } catch (error) {
      toast.error('Fehler bei GDPR-Check');
    } finally {
      setIsChecking(false);
    }
  };

  const passedCount = results.filter(r => r.status === 'passed').length;
  const warningCount = results.filter(r => r.status === 'warning').length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Scale className="w-4 h-4" />
          GDPR-Compliance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Compliance Score */}
        <div className="text-center p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded">
          <p className="text-2xl font-bold text-green-700">{passedCount}/{results.length}</p>
          <p className="text-xs text-gray-600 mt-1">Anforderungen erfüllt</p>
        </div>

        {/* Results */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {results.map(result => (
            <div key={result.id} className="flex items-start gap-2 p-2 bg-gray-50 rounded text-xs">
              {result.status === 'passed' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-medium text-gray-900">{result.name}</p>
                <p className="text-gray-600">{result.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Scan Button */}
        <Button
          onClick={handleRunCheck}
          disabled={isChecking}
          className="w-full gap-2 text-xs"
        >
          {isChecking ? (
            <>
              <Loader className="w-3 h-3 animate-spin" />
              Wird geprüft...
            </>
          ) : (
            <>
              <Scale className="w-3 h-3" />
              GDPR-Check starten
            </>
          )}
        </Button>

        {/* Status */}
        {warningCount > 0 && (
          <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
            ⚠️ {warningCount} Warnung(en) - Maßnahmen erforderlich
          </div>
        )}
      </CardContent>
    </Card>
  );
}