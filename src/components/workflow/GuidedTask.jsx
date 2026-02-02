import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronRight, Check, AlertCircle } from 'lucide-react';

export default function GuidedTask({ type = 'simple_meter', onComplete }) {
  const [step, setStep] = useState(0);

  const guides = {
    simple_meter: [
      {
        title: '📊 Schritt 1: Welcher Zähler?',
        description: 'Welchen Zählertyp möchtest du ablesen?',
        type: 'select',
        options: [
          { value: 'water', label: '💧 Wasser' },
          { value: 'electricity', label: '⚡ Strom' },
          { value: 'gas', label: '🔥 Gas' },
          { value: 'heating', label: '🌡️ Heizung' }
        ]
      },
      {
        title: '📸 Schritt 2: Zählerstand',
        description: 'Tippe den angezeigten Wert ein',
        type: 'input',
        placeholder: 'z.B. 1234.56'
      },
      {
        title: '✅ Fertig!',
        description: 'Deine Ablesung wurde gespeichert',
        type: 'success'
      }
    ],
    create_task: [
      {
        title: '📋 Schritt 1: Was ist zu tun?',
        description: 'Kurze Beschreibung der Aufgabe',
        type: 'input',
        placeholder: 'z.B. Haustür reparieren'
      },
      {
        title: '👤 Schritt 2: Wer macht es?',
        description: 'Wähle einen Team-Mitarbeiter',
        type: 'select',
        options: [
          { value: 'you', label: 'Ich selbst' },
          { value: 'team1', label: 'Mitarbeiter 1' },
          { value: 'team2', label: 'Mitarbeiter 2' }
        ]
      },
      {
        title: '📅 Schritt 3: Wann?',
        description: 'Wann soll es erledigt sein?',
        type: 'date'
      },
      {
        title: '✅ Perfekt!',
        description: 'Aufgabe erstellt. Mitarbeiter wurde benachrichtigt.',
        type: 'success'
      }
    ]
  };

  const currentGuide = guides[type] || guides.simple_meter;
  const currentStep = currentGuide[step];

  const handleNext = () => {
    if (step < currentGuide.length - 1) {
      setStep(step + 1);
    } else {
      onComplete?.();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md sm:max-w-lg">
        <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-t-xl">
          <CardTitle className="text-xl">{currentStep.title}</CardTitle>
        </CardHeader>

        <CardContent className="p-6">
          <p className="text-gray-600 mb-6">{currentStep.description}</p>

          {currentStep.type === 'success' ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-center text-gray-700 font-medium">
                Du machst große Fortschritte! 🎉
              </p>
            </div>
          ) : currentStep.type === 'input' ? (
            <Input
              placeholder={currentStep.placeholder}
              className="mb-6 text-lg py-6"
              autoFocus
            />
          ) : currentStep.type === 'date' ? (
            <input type="date" className="w-full px-4 py-3 border rounded-lg mb-6" autoFocus />
          ) : currentStep.type === 'select' ? (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {currentStep.options.map(opt => (
                <button
                  key={opt.value}
                  className="p-4 border-2 rounded-lg hover:border-indigo-600 hover:bg-indigo-50 transition-all text-center font-medium"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex gap-3">
            {step > 0 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                Zurück
              </Button>
            )}
            <Button
              onClick={handleNext}
              className="flex-1 bg-indigo-600"
            >
              {currentStep.type === 'success' ? 'Fertig!' : 'Weiter'}
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="flex gap-1 mt-6 justify-center">
            {currentGuide.map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i < step ? 'w-8 bg-green-500' :
                  i === step ? 'w-8 bg-indigo-600' :
                  'w-2 bg-gray-300'
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}