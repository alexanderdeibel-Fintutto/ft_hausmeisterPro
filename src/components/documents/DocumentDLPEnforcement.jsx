import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Lock, CheckCircle, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentDLPEnforcement({ document }) {
  const [dlpPolicy, setDlpPolicy] = useState(document?.dlp_policy || {
    enabled: true,
    preventScreenCapture: true,
    preventPrinting: false,
    preventCopyPaste: true,
    preventExport: false,
    watermarking: true,
    expireAccessAfterDays: null,
    requireEncryption: true,
    auditAllAccess: true
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [violations, setViolations] = useState([]);

  const DLP_RULES = [
    { key: 'preventScreenCapture', label: 'Screenshot-Schutz', severity: 'high' },
    { key: 'preventPrinting', label: 'Druckschutz', severity: 'high' },
    { key: 'preventCopyPaste', label: 'Copy-Paste-Schutz', severity: 'medium' },
    { key: 'preventExport', label: 'Export-Schutz', severity: 'high' },
    { key: 'watermarking', label: 'Wasserzeichen', severity: 'low' },
    { key: 'requireEncryption', label: 'Verschlüsselung erforderlich', severity: 'critical' },
    { key: 'auditAllAccess', label: 'Alle Zugriffe protokollieren', severity: 'medium' }
  ];

  useEffect(() => {
    checkDLPViolations();
  }, [document?.id]);

  const checkDLPViolations = async () => {
    try {
      // Simulate violation check
      const logs = await base44.asServiceRole.entities.AuditLog.filter(
        { entity_id: document?.id, entity_type: 'Document' },
        '-timestamp',
        50
      );

      const potentialViolations = logs?.filter(log => 
        (dlpPolicy.preventPrinting && log.action === 'print') ||
        (dlpPolicy.preventScreenCapture && log.action === 'screenshot') ||
        (dlpPolicy.preventExport && log.action === 'export')
      ) || [];

      setViolations(potentialViolations);
    } catch (error) {
      console.error('Violation check error:', error);
    }
  };

  const handleSavePolicy = async () => {
    setIsSaving(true);
    try {
      const user = await base44.auth.me();
      
      await base44.asServiceRole.entities.Document.update(document.id, {
        dlp_policy: {
          ...dlpPolicy,
          updated_by: user?.email,
          updated_at: new Date().toISOString()
        }
      });

      setIsEditing(false);
      toast.success('DLP-Richtlinie gespeichert');
      checkDLPViolations();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-blue-100 text-blue-800'
    };
    return colors[severity] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Data Loss Prevention (DLP)
          </CardTitle>
          {!isEditing && (
            <Button
              onClick={() => setIsEditing(true)}
              size="sm"
              variant="outline"
            >
              Bearbeiten
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {!isEditing ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {DLP_RULES.map(rule => (
                  <div key={rule.key} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
                    {dlpPolicy[rule.key] ? (
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-900">{rule.label}</p>
                      <Badge className={`text-xs mt-1 ${getSeverityColor(rule.severity)}`}>
                        {rule.severity}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 p-3 bg-gray-50 rounded">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={dlpPolicy.enabled}
                  onChange={(checked) => setDlpPolicy({ ...dlpPolicy, enabled: checked })}
                />
                <span className="text-xs font-medium text-gray-700">DLP aktivieren</span>
              </label>

              {dlpPolicy.enabled && (
                <div className="space-y-2 pl-6 border-l-2 border-blue-200">
                  {DLP_RULES.map(rule => (
                    <label key={rule.key} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={dlpPolicy[rule.key]}
                        onChange={(checked) =>
                          setDlpPolicy({ ...dlpPolicy, [rule.key]: checked })
                        }
                      />
                      <span className="text-xs text-gray-700">{rule.label}</span>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleSavePolicy}
                  disabled={isSaving}
                  className="flex-1"
                >
                  Speichern
                </Button>
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Abbrechen
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Violations */}
      {violations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-4 h-4" />
              DLP-Verstöße ({violations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {violations.map(violation => (
                <div key={violation.id} className="p-2 bg-red-50 rounded border border-red-200 text-xs">
                  <p className="font-medium text-red-900">{violation.user_email}</p>
                  <p className="text-red-800">{violation.action} - {new Date(violation.timestamp).toLocaleString('de-DE')}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}