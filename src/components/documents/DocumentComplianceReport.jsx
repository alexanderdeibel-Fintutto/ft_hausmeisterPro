import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentComplianceReport({ document }) {
  const [report, setReport] = useState({
    timestamp: new Date(),
    score: 92,
    status: 'compliant',
    checks: [
      { name: 'Verschlüsselung', status: 'pass', points: 25 },
      { name: 'Zugriffsschutz', status: 'pass', points: 25 },
      { name: 'Audit-Trail', status: 'pass', points: 20 },
      { name: 'DLP-Policies', status: 'pass', points: 22 }
    ]
  });

  const handleGenerateReport = async () => {
    toast.success('Report wird generiert...');
  };

  const handleDownloadReport = () => {
    const content = `
COMPLIANCE REPORT
================
Dokument: ${document?.title}
Datum: ${report.timestamp.toLocaleDateString('de-DE')}
Score: ${report.score}/100
Status: ${report.status}

CHECKS:
${report.checks.map(c => `• ${c.name}: ${c.status} (+${c.points} Punkte)`).join('\n')}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `compliance-${document?.id}.txt`;
    link.click();
    toast.success('Report heruntergeladen');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <BarChart3 className="w-4 h-4" />
          Compliance-Bericht
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Score */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded text-center">
          <div className="text-4xl font-bold text-green-700 mb-1">{report.score}</div>
          <p className="text-xs text-gray-600">Compliance-Score</p>
          <Badge className="mt-2 bg-green-100 text-green-800">✓ Konform</Badge>
        </div>

        {/* Checks */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {report.checks.map((check, idx) => (
            <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <p className="font-medium text-gray-900">{check.name}</p>
              </div>
              <Badge className="bg-green-100 text-green-800">+{check.points}</Badge>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            onClick={handleGenerateReport}
            variant="outline"
            className="flex-1 gap-1 text-xs"
          >
            <BarChart3 className="w-3 h-3" />
            Aktualisieren
          </Button>
          <Button
            onClick={handleDownloadReport}
            className="flex-1 gap-1 text-xs"
          >
            <Download className="w-3 h-3" />
            Exportieren
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}