import React, { useState, useEffect } from 'react';
import { Globe, Languages } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function AutoTranslate({ text, sourceLang = 'de', onTranslated }) {
  const [translating, setTranslating] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
    { code: 'pl', name: 'Polski', flag: '🇵🇱' },
    { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' }
  ];

  const translateText = async (targetLang) => {
    if (!text) return;
    
    setTranslating(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Translate the following text from ${sourceLang} to ${targetLang}. Only return the translated text, nothing else:\n\n${text}`,
        response_json_schema: null
      });
      
      onTranslated?.(result, targetLang);
      toast.success(`✅ Übersetzt zu ${languages.find(l => l.code === targetLang)?.name}`);
      setShowLanguages(false);
    } catch (error) {
      toast.error('Übersetzung fehlgeschlagen');
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setShowLanguages(!showLanguages)}
        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
        title="Übersetzen"
      >
        <Languages className="w-4 h-4" />
      </button>

      {showLanguages && (
        <Card className="absolute top-full right-0 mt-2 w-56 shadow-xl z-50">
          <div className="p-3">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Übersetzen zu:
            </h4>
            <div className="space-y-1">
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => translateText(lang.code)}
                  disabled={translating}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-all text-left"
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span className="text-sm font-medium">{lang.name}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// Auto-detect language component
export function LanguageDetector({ onDetected }) {
  useEffect(() => {
    const detectLanguage = async () => {
      const userLang = navigator.language.split('-')[0];
      onDetected?.(userLang);
      
      // Save preference
      localStorage.setItem('preferredLanguage', userLang);
    };
    
    detectLanguage();
  }, []);

  return null;
}