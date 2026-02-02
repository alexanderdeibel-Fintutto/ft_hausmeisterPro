import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileDown, Mail, Check } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function ExportToLawyer({ caseData }) {
  const [lawyerEmail, setLawyerEmail] = useState('');
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!lawyerEmail.trim()) {
      toast.error('Anwalts-E-Mail erforderlich');
      return;
    }

    setExporting(true);
    try {
      // Generate PDF with all case data
      const response = await base44.functions.invoke('exportCaseForLawyer', {
        caseId: caseData.id,
        lawyerEmail: lawyerEmail
      });

      toast.success('Fall wurde an Anwalt exportiert!');
      setLawyerEmail('');
    } catch (err) {
      toast.error('Export fehlgeschlagen: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileDown className="w-5 h-5 text-purple-600" />
          Fall für Anwalt exportieren
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Anwalts-E-Mail
          </label>
          <div className="flex gap-2">
            <Input
              type="email"
              value={lawyerEmail}
              onChange={(e) => setLawyerEmail(e.target.value)}
              placeholder="anwalt@example.com"
            />
            <Button
              onClick={handleExport}
              disabled={exporting}
              className="bg-purple-600"
            >
              {exporting ? (
                <>Wird exportiert...</>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-1" />
                  Senden
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="p-3 bg-white rounded border border-purple-200 text-sm">
          <p className="font-medium text-gray-900 flex items-center gap-2 mb-2">
            <Check className="w-4 h-4 text-green-600" />
            Im Export enthalten:
          </p>
          <ul className="text-gray-700 space-y-1">
            <li>✓ Alle Konversationen & Chatverläufe</li>
            <li>✓ Hochgeladene Dokumente</li>
            <li>✓ Notizen & Anmerkungen</li>
            <li>✓ Fallzusammenfassung</li>
            <li>✓ Termina & Zeitstrahl</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}