import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader, Globe, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAITranslation({ document, content = '' }) {
  const [translatedText, setTranslatedText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
    { code: 'it', name: 'Italiano' },
    { code: 'nl', name: 'Nederlands' }
  ];

  const handleTranslate = async () => {
    setIsTranslating(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Übersetze den folgenden Text in ${languages.find(l => l.code === targetLanguage)?.name}: "${content.slice(0, 500)}"`,
        add_context_from_internet: false
      });

      setTranslatedText(result);
      toast.success('Übersetzung abgeschlossen');
    } catch (error) {
      toast.error('Übersetzungsfehler');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Globe className="w-4 h-4" />
          AI-Übersetzung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
          <Button
            onClick={handleTranslate}
            disabled={isTranslating || !content}
            className="gap-1 text-xs"
          >
            {isTranslating ? (
              <Loader className="w-3 h-3 animate-spin" />
            ) : (
              <Globe className="w-3 h-3" />
            )}
            Übersetzen
          </Button>
        </div>

        {translatedText && (
          <div className="p-3 bg-blue-50 rounded max-h-32 overflow-y-auto text-xs text-gray-700 leading-relaxed">
            {translatedText}
          </div>
        )}
      </CardContent>
    </Card>
  );
}