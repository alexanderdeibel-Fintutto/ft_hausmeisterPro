import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, Type, Moon, Sun, Volume2, VolumeX } from 'lucide-react';

export default function AccessibilityControls() {
  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem('fontSize') || 'normal';
  });
  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('highContrast') === 'true';
  });
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    return localStorage.getItem('voiceEnabled') === 'true';
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Apply font size
    const root = document.documentElement;
    const sizes = {
      small: '14px',
      normal: '16px',
      large: '18px',
      xlarge: '22px'
    };
    root.style.fontSize = sizes[fontSize];
    localStorage.setItem('fontSize', fontSize);
  }, [fontSize]);

  useEffect(() => {
    // Apply high contrast
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
    localStorage.setItem('highContrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('voiceEnabled', voiceEnabled);
  }, [voiceEnabled]);

  const speak = (text) => {
    if (voiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-44 right-6 w-14 h-14 bg-purple-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-purple-700 transition-all z-40"
        title="Barrierefreiheit"
      >
        <Eye className="w-6 h-6" />
      </button>

      {open && (
        <div className="fixed bottom-60 right-6 z-50">
          <Card className="w-72 shadow-xl">
            <div className="p-4">
              <h3 className="font-bold text-lg mb-4">♿ Barrierefreiheit</h3>

              {/* Font Size */}
              <div className="mb-4">
                <label className="text-sm font-medium block mb-2 flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  Schriftgröße
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['small', 'normal', 'large', 'xlarge'].map(size => (
                    <button
                      key={size}
                      onClick={() => {
                        setFontSize(size);
                        speak(`Schriftgröße ${size}`);
                      }}
                      className={`py-2 rounded-lg font-medium transition-all ${
                        fontSize === size
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {size === 'small' && 'A'}
                      {size === 'normal' && 'A'}
                      {size === 'large' && 'A+'}
                      {size === 'xlarge' && 'A++'}
                    </button>
                  ))}
                </div>
              </div>

              {/* High Contrast */}
              <div className="mb-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <Moon className="w-4 h-4" />
                    Hoher Kontrast
                  </span>
                  <button
                    onClick={() => {
                      setHighContrast(!highContrast);
                      speak(highContrast ? 'Normaler Kontrast' : 'Hoher Kontrast aktiviert');
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      highContrast ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        highContrast ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>
              </div>

              {/* Voice Feedback */}
              <div className="mb-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-medium flex items-center gap-2">
                    {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    Sprachausgabe
                  </span>
                  <button
                    onClick={() => {
                      const newState = !voiceEnabled;
                      setVoiceEnabled(newState);
                      if (newState) speak('Sprachausgabe aktiviert');
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      voiceEnabled ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        voiceEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>
              </div>

              <Button
                onClick={() => setOpen(false)}
                variant="outline"
                className="w-full"
              >
                Schließen
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}