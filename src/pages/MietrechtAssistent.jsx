import React from 'react';
import { Scale } from 'lucide-react';
import MietrechtChat from '../components/ai/MietrechtChat';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import useAuth from '../components/useAuth';

export default function MietrechtAssistent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-gray-400">Lädt...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <HausmeisterHeader />
      
      <div className="max-w-4xl mx-auto p-4 pb-24">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-emerald-900 rounded-full flex items-center justify-center">
              <Scale className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-100">Mietrecht-Assistent</h1>
              <p className="text-gray-400">KI-gestützte Beratung zum deutschen Mietrecht</p>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <h3 className="font-semibold text-gray-200 mb-2">Was ich dir helfen kann:</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>✓ Nebenkostenabrechnungen prüfen</li>
              <li>✓ Mieterhöhungen beurteilen</li>
              <li>✓ Kündigungsfristen erklären</li>
              <li>✓ Mängel und Mietminderung</li>
              <li>✓ Kautionsfragen klären</li>
              <li>✓ Rechte und Pflichten bei Schönheitsreparaturen</li>
            </ul>
          </div>
        </div>

        {/* Chat */}
        <div className="h-[600px]">
          <MietrechtChat />
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
          <p className="text-sm text-blue-300">
            💡 <strong>Tipp:</strong> Für rechtssichere Dokumente und Tools nutze die 
            integrierten Features in HausmeisterPro oder wechsle zu Vermietify für 
            erweiterte Mietrecht-Funktionen.
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}