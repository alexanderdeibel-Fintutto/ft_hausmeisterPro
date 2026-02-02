import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader, Tag, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAutoClassification({ document, onUpdate }) {
  const [classification, setClassification] = useState(document?.ai_classification || null);
  const [isClassifying, setIsClassifying] = useState(false);

  const handleAutoClassify = async () => {
    setIsClassifying(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Klassifiziere automatisch dieses Dokument "${document.title}":
        
        Beschreibung: ${document.description || 'Keine'}
        Dateityp: ${document.mime_type}
        
        Gib folgende Klassifizierungen aus:
        1. Dokumenttyp (z.B. Bericht, Vertrag, Rechnung, Brief, etc.)
        2. Abteilung/Bereich (Finanzen, HR, Recht, Operations, etc.)
        3. Priorität (Niedrig, Mittel, Hoch)
        4. Geheimhaltung (Öffentlich, Intern, Vertraulich, Geheim)
        5. Empfohlene Tags (max 5)
        6. Aufbewahrungsdauer (Tage)
        7. Automationen (z.B. "An Genehmigung weiterleiten", "Archivieren", etc.)
        
        Format: JSON mit detaillierten Feldern`,
        response_json_schema: {
          type: 'object',
          properties: {
            document_type: { type: 'string' },
            department: { type: 'string' },
            priority: { type: 'string' },
            confidentiality: { type: 'string' },
            suggested_tags: { type: 'array', items: { type: 'string' } },
            retention_days: { type: 'number' },
            suggested_automations: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      setClassification(response);
      toast.success('Automatische Klassifizierung abgeschlossen');
    } catch (error) {
      console.error('Classification error:', error);
      toast.error('Fehler bei der Klassifizierung');
    } finally {
      setIsClassifying(false);
    }
  };

  const handleApplyClassification = async () => {
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        ai_classification: classification,
        document_type: classification.document_type,
        tags: classification.suggested_tags,
        classification_applied_at: new Date().toISOString()
      });

      if (onUpdate) {
        onUpdate({ ...document, ...classification });
      }

      toast.success('Klassifizierung angewendet');
    } catch (error) {
      console.error('Apply error:', error);
      toast.error('Fehler beim Anwenden');
    }
  };

  const getPriorityColor = (priority) => {
    if (priority === 'Hoch') return 'bg-red-100 text-red-800';
    if (priority === 'Mittel') return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Tag className="w-4 h-4" />
          Automatische Klassifizierung
        </CardTitle>
        <Button
          onClick={handleAutoClassify}
          disabled={isClassifying}
          size="sm"
          className="gap-1"
        >
          {isClassifying ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Klassifiziert...
            </>
          ) : (
            'Klassifizieren'
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {classification ? (
          <div className="space-y-3">
            {/* Document Type & Department */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-blue-50 rounded">
                <p className="text-xs text-gray-600">Dokumenttyp</p>
                <p className="text-xs font-bold text-gray-900 mt-1">{classification.document_type}</p>
              </div>
              <div className="p-2 bg-purple-50 rounded">
                <p className="text-xs text-gray-600">Abteilung</p>
                <p className="text-xs font-bold text-gray-900 mt-1">{classification.department}</p>
              </div>
            </div>

            {/* Priority & Confidentiality */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Priorität</p>
                <Badge className={`text-xs mt-1 ${getPriorityColor(classification.priority)}`}>
                  {classification.priority}
                </Badge>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Geheimhaltung</p>
                <Badge className="text-xs mt-1 bg-orange-100 text-orange-800">
                  {classification.confidentiality}
                </Badge>
              </div>
            </div>

            {/* Tags */}
            {classification.suggested_tags?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">Empfohlene Tags</p>
                <div className="flex flex-wrap gap-1">
                  {classification.suggested_tags.map((tag, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Retention & Automations */}
            <div className="p-2 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Aufbewahrungsdauer</p>
              <p className="text-xs font-bold text-gray-900 mt-1">{classification.retention_days} Tage</p>
            </div>

            {classification.suggested_automations?.length > 0 && (
              <div className="p-3 bg-green-50 rounded border border-green-200">
                <p className="text-xs font-bold text-green-900 mb-2">Empfohlene Automationen</p>
                <div className="space-y-1">
                  {classification.suggested_automations.map((automation, idx) => (
                    <p key={idx} className="text-xs text-green-800">✓ {automation}</p>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={handleApplyClassification}
              className="w-full gap-1"
            >
              <CheckCircle className="w-4 h-4" />
              Klassifizierung anwenden
            </Button>
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 text-xs">
            Klicken Sie auf "Klassifizieren" für automatische Dokumenteneinstufung.
          </div>
        )}
      </CardContent>
    </Card>
  );
}