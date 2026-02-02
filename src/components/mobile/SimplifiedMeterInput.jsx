import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Camera } from 'lucide-react';
import { LargeTouchButton, TouchInput } from './TouchOptimized';
import { addToOfflineQueue } from '@/components/pwa/EnhancedOfflineSync';
import { toast } from 'sonner';

export default function SimplifiedMeterInput({ onComplete }) {
  const [step, setStep] = useState(0);
  const [meterType, setMeterType] = useState(null);
  const [value, setValue] = useState('');

  const meterTypes = [
    { type: 'water', emoji: '💧', label: 'Wasser', icon: '💧' },
    { type: 'electricity', emoji: '⚡', label: 'Strom', icon: '⚡' },
    { type: 'gas', emoji: '🔥', label: 'Gas', icon: '🔥' },
    { type: 'heating', emoji: '🌡️', label: 'Heizung', icon: '🌡️' }
  ];

  const handleSave = async () => {
    if (!meterType || !value) {
      toast.error('Bitte alle Felder ausfüllen');
      return;
    }

    const data = {
      meter_type: meterType,
      reading_value: parseFloat(value),
      reading_date: new Date().toISOString().split('T')[0],
      recorded_by: 'current_user'
    };

    // Try online save, fallback to offline queue
    try {
      if (navigator.onLine) {
        const { base44 } = await import('@/api/base44Client');
        await base44.entities.MeterReading.create(data);
        toast.success('✅ Zählerstand gespeichert!');
      } else {
        addToOfflineQueue('meterReading', data);
      }
      onComplete?.();
    } catch (error) {
      addToOfflineQueue('meterReading', data);
    }
  };

  if (step === 0) {
    return (
      <div className="p-4 space-y-4">
        <h2 className="text-2xl font-bold text-center mb-6">📊 Welcher Zähler?</h2>
        <div className="grid grid-cols-2 gap-4">
          {meterTypes.map(type => (
            <button
              key={type.type}
              onClick={() => {
                setMeterType(type.type);
                setStep(1);
                const voiceEnabled = localStorage.getItem('voiceEnabled') === 'true';
                if (voiceEnabled && 'speechSynthesis' in window) {
                  const utterance = new SpeechSynthesisUtterance(`${type.label} ausgewählt`);
                  utterance.lang = 'de-DE';
                  window.speechSynthesis.speak(utterance);
                }
              }}
              className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl shadow-md active:scale-95 transition-all min-h-[140px] touch-manipulation hover:shadow-lg"
            >
              <span className="text-6xl mb-3">{type.emoji}</span>
              <span className="text-xl font-semibold text-gray-900">{type.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="p-4 space-y-6">
        <div className="text-center">
          <span className="text-6xl">
            {meterTypes.find(m => m.type === meterType)?.emoji}
          </span>
          <h2 className="text-2xl font-bold mt-4">Zählerstand eingeben</h2>
        </div>

        <div>
          <label className="block text-lg font-medium mb-3 text-gray-700">
            Angezeigter Wert:
          </label>
          <input
            type="number"
            step="0.01"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="z.B. 1234.56"
            className="w-full text-3xl font-bold text-center py-6 px-4 border-4 border-indigo-600 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-300 touch-manipulation"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={() => setStep(0)}
            className="py-6 text-lg"
          >
            ← Zurück
          </Button>
          <Button
            onClick={handleSave}
            className="bg-green-600 hover:bg-green-700 py-6 text-lg font-semibold"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Speichern
          </Button>
        </div>
      </div>
    );
  }
}