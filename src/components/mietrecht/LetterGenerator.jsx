import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Loader, Download, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

const letterTypes = [
  {
    id: 'complaint',
    title: '📋 Beschwerde-/Mängelrüge',
    description: 'Formales Schreiben für Mängel in der Wohnung'
  },
  {
    id: 'rent_deposit',
    title: '💰 Kaution-Rückforderung',
    description: 'Brief zur Forderung der Mietkaution'
  },
  {
    id: 'eviction_objection',
    title: '⚖️ Kündigungs-Widerspruch',
    description: 'Widerspruch gegen Mietkündigung'
  }
];

export default function LetterGenerator({ conversationId }) {
  const [selectedType, setSelectedType] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [letter, setLetter] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (type) => {
    setGenerating(true);
    try {
      const response = await base44.functions.invoke('generateComplaintLetter', {
        conversationId,
        letterType: type
      });

      if (response.data.success) {
        setLetter(response.data.content);
        setSelectedType(type);
        toast.success('Brief generiert');
      }
    } catch (err) {
      toast.error('Fehler beim Generieren');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  if (letter) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Generierter Brief</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setLetter(null)}
              >
                ← Zurück
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Preview */}
            <div
              className="border rounded-lg p-6 bg-white text-sm leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: letter.letter_html }}
            />

            {/* Important Notes */}
            {letter.important_notes && letter.important_notes.length > 0 && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs font-semibold text-yellow-900 mb-2">⚠️ Wichtig:</p>
                <ul className="text-xs text-yellow-800 space-y-1">
                  {letter.important_notes.map((note, idx) => (
                    <li key={idx}>• {note}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(letter.letter_text);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? (
                  <Check className="w-4 h-4 mr-2 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4 mr-2" />
                )}
                {copied ? 'Kopiert' : 'Kopieren'}
              </Button>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Als Word exportieren
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              💡 Tipp: Ergänzen Sie den Brief mit Ihrer Adresse und persönlichen Daten vor dem Versand.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          Brief-Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600">
          Generiere formale Beschwerdebriefe basierend auf deiner Konversation
        </p>

        <div className="grid gap-2">
          {letterTypes.map(type => (
            <button
              key={type.id}
              onClick={() => handleGenerate(type.id)}
              disabled={generating}
              className={`p-3 border rounded-lg text-left hover:bg-gray-50 transition-colors ${
                generating ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{type.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{type.description}</p>
                </div>
                {generating ? (
                  <Loader className="w-4 h-4 text-indigo-600 animate-spin flex-shrink-0" />
                ) : (
                  <span className="text-lg">→</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}