import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Play } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function ComplianceFrameworkAuditor() {
  const [framework, setFramework] = useState('hipaa');
  const [auditResult, setAuditResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const frameworks = ['hipaa', 'iso27001', 'soc2'];

  const handleRunAudit = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('complianceAudit', { framework });
      setAuditResult(response.data);
      toast.success('Compliance Audit abgeschlossen');
    } catch (err) {
      toast.error('Audit Fehler: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Compliance Auditor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex gap-1">
          {frameworks.map(f => (
            <Badge
              key={f}
              className={`cursor-pointer text-xs ${framework === f ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
              onClick={() => setFramework(f)}
            >
              {f.toUpperCase()}
            </Badge>
          ))}
        </div>
        <Button onClick={handleRunAudit} disabled={loading} className="w-full gap-1">
          <Play className="w-3 h-3" />
          Audit starten
        </Button>
        {auditResult && (
          <div className="p-2 bg-gray-50 rounded text-xs space-y-1">
            <p className="font-medium">Score: {auditResult.summary.averageScore}/100</p>
            {auditResult.checks.map((c, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span>{c.check}</span>
                <Badge className={c.status === 'passed' ? 'bg-green-100' : 'bg-yellow-100'}>
                  {c.score}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}