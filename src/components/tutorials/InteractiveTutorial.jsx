import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, CheckCircle, Book, Video } from 'lucide-react';

export default function InteractiveTutorial() {
  const [selectedTutorial, setSelectedTutorial] = useState(null);

  const tutorials = [
    {
      id: 'getting_started',
      icon: '🚀',
      title: 'Getting Started',
      duration: '3 Min',
      steps: [
        { title: 'Dashboard kennenlernen', desc: 'Überblick über die Hauptansicht', emoji: '📊' },
        { title: 'Erste Aufgabe erstellen', desc: 'So legst du eine neue Aufgabe an', emoji: '➕' },
        { title: 'Team einladen', desc: 'Mitarbeiter zur App hinzufügen', emoji: '👥' }
      ]
    },
    {
      id: 'time_tracking',
      icon: '⏱️',
      title: 'Zeit-Tracking',
      duration: '2 Min',
      steps: [
        { title: 'Timer starten', desc: 'Arbeitszeit erfassen', emoji: '▶️' },
        { title: 'Zeit stoppen', desc: 'Arbeit beenden und speichern', emoji: '⏸️' },
        { title: 'Zeiteinträge ansehen', desc: 'Übersicht deiner Arbeitszeit', emoji: '📋' }
      ]
    },
    {
      id: 'meter_reading',
      icon: '📊',
      title: 'Zählerstände',
      duration: '2 Min',
      steps: [
        { title: 'Zählertyp wählen', desc: 'Wasser, Strom, Gas oder Heizung', emoji: '💧' },
        { title: 'Wert eingeben', desc: 'Abgelesenen Stand eintragen', emoji: '🔢' },
        { title: 'Foto-OCR nutzen', desc: 'Automatische Erkennung per Kamera', emoji: '📸' }
      ]
    },
    {
      id: 'reports',
      icon: '📈',
      title: 'Berichte erstellen',
      duration: '4 Min',
      steps: [
        { title: 'Report-Typ wählen', desc: 'Aufgaben, Zeit oder Kosten', emoji: '📊' },
        { title: 'Zeitraum festlegen', desc: 'Welche Daten einbeziehen', emoji: '📅' },
        { title: 'Exportieren', desc: 'PDF, Excel oder E-Mail', emoji: '📧' }
      ]
    },
    {
      id: 'advanced',
      icon: '🔧',
      title: 'Advanced Features',
      duration: '5 Min',
      steps: [
        { title: 'Sprachbefehle', desc: 'Navigation per Stimme', emoji: '🎤' },
        { title: 'Offline-Modus', desc: 'Ohne Internet arbeiten', emoji: '📴' },
        { title: 'Automatisierung', desc: 'Wiederkehrende Aufgaben', emoji: '🤖' }
      ]
    }
  ];

  if (!selectedTutorial) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Book className="w-6 h-6 text-indigo-600" />
          🎓 Interaktive Tutorials
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tutorials.map(tutorial => (
            <Card 
              key={tutorial.id}
              className="hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setSelectedTutorial(tutorial)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-5xl">{tutorial.icon}</span>
                  <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">
                    {tutorial.duration}
                  </span>
                </div>
                <h4 className="font-bold text-lg mb-2">{tutorial.title}</h4>
                <p className="text-sm text-gray-600 mb-4">
                  {tutorial.steps.length} Schritte
                </p>
                <Button className="w-full bg-indigo-600">
                  <Play className="w-4 h-4 mr-2" />
                  Tutorial starten
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Card>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-5xl">{selectedTutorial.icon}</span>
            <div>
              <h3 className="text-xl font-bold">{selectedTutorial.title}</h3>
              <p className="text-sm text-gray-600">{selectedTutorial.duration} • {selectedTutorial.steps.length} Schritte</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setSelectedTutorial(null)}>
            Zurück
          </Button>
        </div>

        <div className="space-y-4">
          {selectedTutorial.steps.map((step, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all"
            >
              <div className="flex items-center justify-center w-10 h-10 bg-indigo-600 text-white rounded-full font-bold flex-shrink-0">
                {idx + 1}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <span className="text-2xl">{step.emoji}</span>
                  {step.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">{step.desc}</p>
              </div>
              <CheckCircle className="w-5 h-5 text-gray-300" />
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-900">
            💡 <strong>Tipp:</strong> Probiere jeden Schritt direkt in der App aus, während du das Tutorial durchgehst!
          </p>
        </div>
      </div>
    </Card>
  );
}