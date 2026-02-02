import React, { useState } from 'react';
import { HelpCircle, X, CheckCircle2, Lightbulb, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function ContextualHelp({ pageKey = 'dashboard' }) {
  const [open, setOpen] = useState(false);
  const [seenTips, setSeenTips] = useState(() => {
    const saved = localStorage.getItem('seenTips');
    return saved ? JSON.parse(saved) : {};
  });

  const helpContent = {
    dashboard: {
      title: '📊 Dashboard Guide',
      sections: [
        { icon: CheckCircle2, text: 'Grüne Karte = Aufgabe abgeschlossen' },
        { icon: Lightbulb, text: 'Klick auf eine Aufgabe = Details sehen' },
        { icon: Play, text: 'Rote Schaltfläche = Neue Aufgabe schnell starten' }
      ]
    },
    meterReading: {
      title: '🔢 Zählerstandsverwaltung',
      sections: [
        { icon: CheckCircle2, text: 'Einfach: Zahl eingeben → Speichern' },
        { icon: Lightbulb, text: 'Foto machen? Unser AI liest es automatisch ab' },
        { icon: Play, text: 'Historische Daten helfen dem Verwalter' }
      ]
    },
    timeTracking: {
      title: '⏱️ Zeit-Tracking',
      sections: [
        { icon: Play, text: 'Grüner Button = Start. Arbeit wird gemessen' },
        { icon: CheckCircle2, text: 'Stopp wenn fertig → wird automatisch berechnet' },
        { icon: Lightbulb, text: 'Deine Zeit = dein Geld (für Abrechnungen)' }
      ]
    },
    taskManager: {
      title: '✅ Aufgabenverwaltung',
      sections: [
        { icon: CheckCircle2, text: 'Klick auf Kreis = Aufgabe erledigt' },
        { icon: Lightbulb, text: 'Vergeben: Aufgabe erstellen → Team-Name wählen' },
        { icon: Play, text: 'Farben zeigen: Offen (gelb), In Bearbeitung (blau), Fertig (grün)' }
      ]
    }
  };

  const content = helpContent[pageKey] || helpContent.dashboard;

  if (seenTips[pageKey]) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-all z-40"
        title="Hilfe anzeigen"
      >
        <HelpCircle className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Card className="w-80 shadow-xl">
        <div className="p-4">
          <div className="flex items-start justify-between mb-4">
            <h3 className="font-bold text-lg">{content.title}</h3>
            <button onClick={() => {
              setSeenTips({ ...seenTips, [pageKey]: true });
              localStorage.setItem('seenTips', JSON.stringify({ ...seenTips, [pageKey]: true }));
            }}>
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="space-y-3 mb-4">
            {content.sections.map((section, idx) => {
              const Icon = section.icon;
              return (
                <div key={idx} className="flex gap-3 text-sm">
                  <Icon className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{section.text}</span>
                </div>
              );
            })}
          </div>

          <Button
            onClick={() => setSeenTips({ ...seenTips, [pageKey]: true })}
            className="w-full bg-indigo-600"
            size="sm"
          >
            Got it! 👍
          </Button>
        </div>
      </Card>
    </div>
  );
}