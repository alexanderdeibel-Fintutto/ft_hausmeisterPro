import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

export default function VoiceCommands() {
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    // Check if Speech Recognition is supported
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSupported(true);
    }
  }, []);

  const commands = {
    'dashboard': () => navigate(createPageUrl('HausmeisterProDashboard')),
    'aufgaben': () => navigate(createPageUrl('Tasks')),
    'neue aufgabe': () => navigate(createPageUrl('NewTask')),
    'zähler': () => navigate(createPageUrl('HausmeisterMeterReading')),
    'zeit': () => navigate(createPageUrl('TimeTracking')),
    'team': () => navigate(createPageUrl('HausmeisterTeamManagement')),
    'berichte': () => navigate(createPageUrl('HausmeisterReporting')),
    'hilfe': () => speak('Sage Dashboard, Aufgaben, Zähler, Zeit, Team oder Berichte'),
  };

  const startListening = () => {
    if (!supported) {
      toast.error('Spracherkennung wird nicht unterstützt');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'de-DE';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      speak('Ich höre zu');
    };

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase();
      setTranscript(text);
      handleCommand(text);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setListening(false);
      toast.error('Spracherkennung fehlgeschlagen');
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const handleCommand = (text) => {
    // Find matching command
    for (const [cmd, action] of Object.entries(commands)) {
      if (text.includes(cmd)) {
        speak(`Öffne ${cmd}`);
        action();
        return;
      }
    }

    speak('Befehl nicht verstanden. Sage Hilfe für Befehle.');
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!supported) return null;

  return (
    <button
      onClick={startListening}
      disabled={listening}
      className={`fixed bottom-24 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all z-40 ${
        listening ? 'bg-red-600 animate-pulse' : 'bg-green-600 hover:bg-green-700'
      } text-white`}
      title="Sprachbefehle (drücken und sprechen)"
    >
      {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
    </button>
  );
}