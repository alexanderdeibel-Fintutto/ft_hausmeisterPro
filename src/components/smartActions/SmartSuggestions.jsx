import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, X } from 'lucide-react';

export default function SmartSuggestions({ userRole = 'staff', completedActions = [] }) {
  const [suggestions, setSuggestions] = useState([]);
  const [dismissed, setDismissed] = useState(() => {
    const saved = localStorage.getItem('dismissedSuggestions');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    generateSuggestions();
  }, [userRole, completedActions]);

  const generateSuggestions = () => {
    const allSuggestions = {
      staff: [
        {
          id: 'time_tracking',
          title: '⏱️ Hast du deine Zeit gemessen?',
          description: 'Mit Zeit-Tracking siehst du später, wie lange jede Aufgabe dauerte.',
          emoji: '💡'
        },
        {
          id: 'task_details',
          title: '📸 Fotos dokumentieren die Arbeit',
          description: 'Bevor/Nachher-Fotos helfen dir und dem Verwalter - einfach machen!',
          emoji: '📷'
        },
        {
          id: 'completion_notes',
          title: '✏️ Notizen bei Fertigstellung',
          description: 'Was hast du gemacht? 1-2 Sätze helfen allen.',
          emoji: '📝'
        }
      ],
      manager: [
        {
          id: 'team_check',
          title: '👥 Team im Überblick?',
          description: 'Wer war diese Woche aktiv? Schau das Dashboard.',
          emoji: '📊'
        },
        {
          id: 'budget_check',
          title: '💰 Budget im Plan?',
          description: 'Kosten überschreiten sich schnell - regelmäßig checken!',
          emoji: '📈'
        },
        {
          id: 'automation',
          title: '🤖 Wiederkehrende Aufgaben?',
          description: 'Automatisierung spart Zeit. Wöchentlich? Monatlich?',
          emoji: '⚙️'
        }
      ],
      owner: [
        {
          id: 'analytics',
          title: '📉 Team-Performance?',
          description: 'Analytics zeigen, wer gut arbeitet und wo Probleme sind.',
          emoji: '📊'
        },
        {
          id: 'team_size',
          title: '👥 Team wächst?',
          description: 'Mit mehr Mitarbeitern brauchst du bessere Planung.',
          emoji: '🚀'
        },
        {
          id: 'integrations',
          title: '🔗 Mit Verwalter-Software verbunden?',
          description: 'Automatische Synchronisation spart 10+ Stunden/Woche!',
          emoji: '⚡'
        }
      ]
    };

    const roleSuggestions = allSuggestions[userRole] || [];
    const activeSuggestions = roleSuggestions.filter(
      s => !dismissed[s.id]
    ).slice(0, 2);

    setSuggestions(activeSuggestions);
  };

  const dismiss = (id) => {
    setDismissed({ ...dismissed, [id]: true });
    localStorage.setItem('dismissedSuggestions', JSON.stringify({ ...dismissed, [id]: true }));
    setSuggestions(suggestions.filter(s => s.id !== id));
  };

  if (suggestions.length === 0) return null;

  return (
    <div className="space-y-3">
      {suggestions.map(suggestion => (
        <Card key={suggestion.id} className="border-l-4 border-l-yellow-400 bg-yellow-50">
          <div className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-600" />
                  {suggestion.title}
                </h4>
                <p className="text-sm text-gray-700 mt-1">{suggestion.description}</p>
              </div>
              <button
                onClick={() => dismiss(suggestion.id)}
                className="text-gray-400 hover:text-gray-600 ml-4"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}