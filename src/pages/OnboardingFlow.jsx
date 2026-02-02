import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function OnboardingFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState(null);

  const roleSelection = [
    {
      emoji: '👴',
      role: 'simple',
      title: 'Ich notiere nur Zähler',
      description: 'Einfach, schnell, unkompliziert',
      features: ['Zählerstand eingeben', 'Speichern', 'Fertig']
    },
    {
      emoji: '👔',
      role: 'manager',
      title: 'Ich bin der Verwalter',
      description: 'Überblick über alles, einfache Bedienung',
      features: ['Alle Aufgaben sehen', 'Team-Überblick', 'Berichte']
    },
    {
      emoji: '🧑‍💼',
      role: 'owner',
      title: 'Ich bin Chef mit Team',
      description: 'Volle Kontrolle & alle Power-Features',
      features: ['Alles verwalten', 'Team optimieren', 'Automatisierung']
    },
    {
      emoji: '🌍',
      role: 'international',
      title: 'Ich spreche kein Deutsch',
      description: 'Nur Bilder & Icons - keine Sprache nötig',
      features: ['Visuell intuitiv', 'Alle Funktionen', 'Keine Sprachbarriere']
    }
  ];

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-700 p-4 flex items-center justify-center">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-3">👋 Willkommen bei HausmeisterPro!</h1>
            <p className="text-indigo-100 text-lg">Lass uns die App für dich optimieren</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roleSelection.map((option) => (
              <button
                key={option.role}
                onClick={() => setSelectedRole(option.role)}
                className="text-left"
              >
                <Card className="hover:ring-2 hover:ring-indigo-600 transition-all h-full">
                  <CardContent className="p-6">
                    <div className="text-5xl mb-4">{option.emoji}</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{option.title}</h3>
                    <p className="text-gray-600 mb-4">{option.description}</p>
                    <div className="space-y-2">
                      {option.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          {feature}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex gap-2 justify-between mb-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-all ${
                  i <= step ? 'bg-indigo-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {step === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-6">🎯</div>
              <h2 className="text-2xl font-bold mb-3">Deine erste Aufgabe?</h2>
              <p className="text-gray-600 mb-6">Das ist super einfach!</p>
              <Button onClick={() => setStep(1)} className="w-full bg-indigo-600">
                Weiter <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <Card>
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="text-6xl mb-4">✏️</div>
                <h2 className="text-2xl font-bold mb-3">So einfach!</h2>
                <div className="space-y-4 text-left max-w-sm mx-auto">
                  <div className="flex gap-4">
                    <span className="text-2xl">1️⃣</span>
                    <div>
                      <p className="font-semibold">Titel eingeben</p>
                      <p className="text-sm text-gray-600">z.B. "Haustür reparieren"</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-2xl">2️⃣</span>
                    <div>
                      <p className="font-semibold">Wer macht es?</p>
                      <p className="text-sm text-gray-600">Dich selbst oder Mitarbeiter</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-2xl">3️⃣</span>
                    <div>
                      <p className="font-semibold">Wann?</p>
                      <p className="text-sm text-gray-600">Heute, morgen, oder später</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-2xl">✅</span>
                    <div>
                      <p className="font-semibold">Speichern!</p>
                      <p className="text-sm text-gray-600">Fertig. Team wird benachrichtigt.</p>
                    </div>
                  </div>
                </div>
              </div>
              <Button onClick={() => setStep(2)} className="w-full bg-indigo-600">
                Weiter <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-6">💡</div>
              <h2 className="text-2xl font-bold mb-3">Noch ein Tipp!</h2>
              <p className="text-gray-600 mb-4">
                Wenn du oben links das <strong>❓</strong> Symbol siehst, klick drauf!
              </p>
              <p className="text-gray-600 mb-8">Überall gibts schnelle Hilfe.</p>
              <Button onClick={() => setStep(3)} className="w-full bg-indigo-600">
                Verstanden! <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-6">🚀</div>
              <h2 className="text-2xl font-bold mb-3">Los geht's!</h2>
              <p className="text-gray-600 mb-8">
                Du bist bereit. Entdecke mehr Features während du arbeitest.
              </p>
              <Button
                onClick={() => navigate(createPageUrl('HausmeisterProDashboard'))}
                className="w-full bg-indigo-600"
              >
                Zum Dashboard
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}