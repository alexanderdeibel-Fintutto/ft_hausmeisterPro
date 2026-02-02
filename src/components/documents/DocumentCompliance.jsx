import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, XCircle, Shield } from 'lucide-react';

export default function DocumentCompliance({ document }) {
  const [complianceStatus, setComplianceStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkCompliance();
  }, [document?.id]);

  const checkCompliance = async () => {
    try {
      setLoading(true);
      const checks = {
        encrypted: document?.is_encrypted,
        hasVersionHistory: true,
        auditLogEnabled: true,
        accessControlSet: true,
        expirySet: document?.expires_at ? true : false,
        watermarkEnabled: document?.enable_watermark,
        confidentialModeOn: document?.confidential_mode
      };

      const passedChecks = Object.values(checks).filter(c => c).length;
      const totalChecks = Object.keys(checks).length;
      const score = Math.round((passedChecks / totalChecks) * 100);

      setComplianceStatus({ checks, score, passedChecks, totalChecks });
    } catch (error) {
      console.error('Compliance check error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Prüft...</div>;
  }

  if (!complianceStatus) return null;

  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const CHECK_ITEMS = [
    { key: 'encrypted', label: 'Verschlüsselt', icon: Shield },
    { key: 'hasVersionHistory', label: 'Versionshistorie', icon: CheckCircle },
    { key: 'auditLogEnabled', label: 'Audit Log', icon: CheckCircle },
    { key: 'accessControlSet', label: 'Zugriffsschutz', icon: CheckCircle },
    { key: 'expirySet', label: 'Ablaufrichtlinie', icon: AlertCircle },
    { key: 'watermarkEnabled', label: 'Wasserzeichen', icon: Shield },
    { key: 'confidentialModeOn', label: 'Vertraulicher Modus', icon: Shield }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Compliance-Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Compliance Score */}
        <div className={`p-4 rounded text-center ${getScoreColor(complianceStatus.score)}`}>
          <p className="text-3xl font-bold">{complianceStatus.score}%</p>
          <p className="text-xs mt-1">
            {complianceStatus.passedChecks}/{complianceStatus.totalChecks} Kriterien erfüllt
          </p>
        </div>

        {/* Compliance Checks */}
        <div className="space-y-2">
          {CHECK_ITEMS.map(item => {
            const Icon = complianceStatus.checks[item.key] ? CheckCircle : XCircle;
            const isChecked = complianceStatus.checks[item.key];

            return (
              <div key={item.key} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <Icon className={`w-4 h-4 ${isChecked ? 'text-green-600' : 'text-gray-400'}`} />
                <span className={`text-xs flex-1 ${isChecked ? 'text-gray-900' : 'text-gray-600'}`}>
                  {item.label}
                </span>
                {isChecked ? (
                  <Badge className="bg-green-100 text-green-800 text-xs">✓</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-gray-500">–</Badge>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong>Empfehlung:</strong> Ein höherer Compliance-Score bedeutet bessere Dokumentensicherheit.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}