import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function VoiceCommands({ onCommand }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported');
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = 'de-DE';
    rec.continuous = false;
    rec.interimResults = true;

    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);

    rec.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          processCommand(transcript);
        } else {
          interimTranscript += transcript;
        }
      }
      setTranscript(interimTranscript);
    };

    rec.onerror = (event) => {
      toast.error(`Spracherkennung Fehler: ${event.error}`);
    };

    setRecognition(rec);
  }, []);

  const processCommand = (text) => {
    const cmd = text.toLowerCase().trim();
    
    if (cmd.includes('neuer fall')) {
      onCommand({ type: 'new_case' });
      toast.success('Neuer Fall wird erstellt');
    } else if (cmd.includes('neuer termin')) {
      onCommand({ type: 'new_appointment' });
      toast.success('Neuer Termin wird geplant');
    } else if (cmd.includes('dokument hochladen')) {
      onCommand({ type: 'upload_document' });
      toast.success('Dokument-Upload wird geöffnet');
    } else if (cmd.includes('meine fälle')) {
      onCommand({ type: 'view_cases' });
      toast.success('Fälle werden angezeigt');
    } else if (cmd.includes('hilfe')) {
      toast.info('Befehle: "neuer Fall", "neuer Termin", "dokument hochladen", "meine Fälle"');
    } else {
      toast.error(`Befehl nicht erkannt: "${text}"`);
    }
    
    setTranscript('');
  };

  const startListening = () => {
    if (recognition) {
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
    }
  };

  return (
    <div className="fixed bottom-20 right-6 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-40">
      <div className="mb-3">
        <p className="text-xs font-semibold text-gray-700 mb-2">Sprachbefehle</p>
        <div className="text-sm text-gray-600 min-h-6">
          {isListening ? (
            <span className="flex items-center gap-2 text-blue-600">
              <Volume2 className="w-4 h-4 animate-pulse" />
              Höre zu...
            </span>
          ) : transcript ? (
            <span>{transcript}</span>
          ) : (
            <span className="text-gray-400">Drücke Mikrofon zum Sprechen</span>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {!isListening ? (
          <Button
            size="sm"
            onClick={startListening}
            className="flex-1 bg-blue-600"
          >
            <Mic className="w-4 h-4 mr-1" />
            Start
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={stopListening}
            className="flex-1 bg-red-600"
          >
            <MicOff className="w-4 h-4 mr-1" />
            Stop
          </Button>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-2">
        z.B. "neuer Fall", "neuer Termin"
      </p>
    </div>
  );
}