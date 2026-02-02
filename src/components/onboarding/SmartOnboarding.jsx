import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, Zap, Users, BarChart3, Clock, DollarSign, MapPin, X } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { useNavigate } from 'react-router-dom';

export default function SmartOnboarding({ onComplete, userRole = 'staff' }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const workflows = {
    simple: [
      {
        title: '📱 Willkommen bei HausmeisterPro',
        description: 'Die perfekte App für deine tägliche Arbeit',
        icon: '👋',
        action: 'Weiter'
      },
      {
        title: '📊 Zähler? Ganz einfach!',
        description: 'Tippe einen Wert ein → Speichern. Fertig.',
        icon: '🔢',
        action: 'Zähler notieren',
        link: 'HausmeisterMeterReading'
      }
    ],
    manager: [
      {
        title: '👔 Dein Team-Management',
        description: 'Überblick über alle Aufgaben und Mitarbeiter',
        icon: '📋',
        action: 'Weiter'
      },
      {
        title: '✅ Aufgaben vergeben',
        description: 'Schnell Aufgaben erstellen → Zuweisen → Fertig',
        icon: '🎯',
        action: 'Erste Aufgabe',
        link: 'NewTask'
      },
      {
        title: '📈 Berichte in 1 Klick',
        description: 'Alle wichtigen Daten sofort im Überblick',
        icon: '📊',
        action: 'Zu Berichten',
        link: 'HausmeisterReporting'
      }
    ],
    owner: [
      {
        title: '🚀 Du bist der Boss',
        description: 'Verwalte dein ganzes Unternehmen von hier',
        icon: '👨‍💼',
        action: 'Weiter'
      },
      {
        title: '⚙️ Features erkunden',
        description: 'Jede Menge Power-Tools warten auf dich',
        icon: '🔧',
        action: 'Weiter'
      },
      {
        title: '🎓 Smart Guides',
        description: 'Jederzeit: ? klicken = Hilfe',
        icon: '💡',
        action: 'Los geht\'s!',
        final: true
      }
    ]
  };

  const steps = workflows[userRole] || workflows.simple;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCompleted(true);
      onComplete?.();
    }
  };

  const currentStepData = steps[currentStep];

  if (completed) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <div className="p-8 text-center">
          <div className="text-6xl mb-6">{currentStepData.icon}</div>
          <h2 className="text-2xl font-bold mb-3 text-gray-900">{currentStepData.title}</h2>
          <p className="text-gray-600 mb-8">{currentStepData.description}</p>

          <div className="flex gap-3">
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="flex-1"
              >
                Zurück
              </Button>
            )}
            <Button
              onClick={() => {
                if (currentStepData.link) {
                  navigate(createPageUrl(currentStepData.link));
                } else {
                  handleNext();
                }
              }}
              className="flex-1 bg-indigo-600"
            >
              {currentStepData.action}
              {!currentStepData.link && <ChevronRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>

          <div className="flex gap-1 mt-6 justify-center">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-2 w-8 rounded-full transition-all ${
                  i <= currentStep ? 'bg-indigo-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}