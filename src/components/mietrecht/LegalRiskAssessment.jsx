import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, Info, Loader } from 'lucide-react';
import { toast } from 'sonner';

const riskColors = {
  low: 'bg-green-50 border-green-200',
  medium: 'bg-yellow-50 border-yellow-200',
  high: 'bg-orange-50 border-orange-200',
  critical: 'bg-red-50 border-red-200'
};

const riskIcons = {
  low: <CheckCircle className="w-5 h-5 text-green-600" />,
  medium: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
  high: <AlertTriangle className="w-5 h-5 text-orange-600" />,
  critical: <AlertTriangle className="w-5 h-5 text-red-600" />
};

export default function LegalRiskAssessment({ conversationId }) {
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAssess = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('assessLegalRisks', {
        conversationId
      });

      if (response.data.success) {
        setAssessment(response.data.analysis);
        toast.success('Rechtsrisiken analysiert');
      }
    } catch (err) {
      toast.error('Fehler bei der Analyse');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!assessment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Rechtliche Risikoanalyse
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Analysiere diese Konversation auf potenzielle Rechtsverletzungen
          </p>
          <Button onClick={handleAssess} disabled={loading} className="w-full">
            {loading ? (
              <Loader className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Analyse starten
          </Button>
        </CardContent>
      </Card>
    );
  }

  const riskClass = riskColors[assessment.risk_level];

  return (
    <div className="space-y-4">
      {/* Overall Risk */}
      <Card className={`border-2 ${riskClass}`}>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            {riskIcons[assessment.risk_level]}
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">
                Risiko-Niveau: {assessment.risk_level.toUpperCase()}
              </h3>
              <p className="text-sm text-gray-700">{assessment.overall_assessment}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Identified Risks */}
      {assessment.identified_risks?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">⚠️ Identifizierte Risiken</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {assessment.identified_risks.map((risk, idx) => (
              <div
                key={idx}
                className={`p-3 border rounded-lg ${riskColors[risk.severity] || 'bg-gray-50'}`}
              >
                <h4 className="font-semibold text-sm text-gray-900 mb-1">
                  {risk.title}
                </h4>
                <p className="text-xs text-gray-700 mb-2">{risk.description}</p>
                <p className="text-xs text-gray-600 mb-2">
                  <strong>Rechtliche Grundlage:</strong> {risk.legal_basis}
                </p>
                <p className="text-xs font-medium text-blue-700 bg-blue-50 p-2 rounded">
                  💡 {risk.recommendation}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Favorable Points */}
      {assessment.favorable_points?.length > 0 && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-base text-green-900">✓ Ihre Stärken</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {assessment.favorable_points.map((point, idx) => (
                <li key={idx} className="flex gap-2 text-sm text-green-800">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  {point}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      {assessment.next_steps?.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base text-blue-900">📋 Nächste Schritte</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {assessment.next_steps.map((step, idx) => (
                <li key={idx} className="flex gap-2 text-sm text-blue-800">
                  <span className="font-bold flex-shrink-0">{idx + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Lawyer Recommendation */}
      {assessment.should_consult_lawyer && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900 text-sm">
                Empfehlung: Konsultieren Sie einen Rechtsanwalt
              </p>
              <p className="text-xs text-red-800 mt-1">
                Basierend auf der Analyse wird empfohlen, einen Fachmann zu konsultieren.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}