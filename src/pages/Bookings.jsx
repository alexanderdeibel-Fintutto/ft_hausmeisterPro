import React, { useState } from 'react';
import { Plus, Upload, Receipt } from 'lucide-react';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import TransactionCategorizer from '../components/bookings/TransactionCategorizer';
import useAuth from '../components/useAuth';
import FeatureGate from '../components/hausmeister/FeatureGate';

export default function Bookings() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [showCategorizer, setShowCategorizer] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Hier würde CSV-Import kommen
    // Für Demo: Beispiel-Transaktionen
    setTransactions([
      {
        date: '2026-01-15',
        amount: 850.00,
        counterparty_name: 'Müller Schmidt',
        reference: 'Miete Januar 2026',
        name: 'Müller Schmidt'
      },
      {
        date: '2026-01-10',
        amount: -125.50,
        counterparty_name: 'Stadtwerke München',
        reference: 'Stromabrechnung Q4/2025',
        name: 'Stadtwerke München'
      },
      {
        date: '2026-01-08',
        amount: -89.90,
        counterparty_name: 'Handwerker GmbH',
        reference: 'Reparatur Heizung Whg 3',
        name: 'Handwerker GmbH'
      }
    ]);
    setShowCategorizer(true);
  };

  return (
    <FeatureGate requiredTier="pro" featureName="Buchungen & KI-Kategorisierung">
      <div className="min-h-screen bg-gray-900">
        <HausmeisterHeader />
      
      <div className="max-w-6xl mx-auto p-4 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Buchungen</h1>
            <p className="text-gray-400">Automatische Kategorisierung mit KI</p>
          </div>
          
          <div className="flex gap-2">
            <label className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer transition-colors">
              <Upload className="w-5 h-5" />
              Import
              <input 
                type="file" 
                accept=".csv,.xlsx" 
                className="hidden" 
                onChange={handleFileUpload}
              />
            </label>
            
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-colors">
              <Plus className="w-5 h-5" />
              Manuell
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Receipt className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-300">
              <p className="font-medium mb-2">KI-Buchungsassistent</p>
              <ul className="space-y-1 text-blue-400">
                <li>• Automatische Kategorisierung nach BetrKV</li>
                <li>• Zuordnung zu Objekten und Mietern</li>
                <li>• Erkennung steuerrelevanter Vorgänge (Anlage V, §35a)</li>
                <li>• Lernt aus deinen Korrekturen</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Categorizer */}
        {showCategorizer && transactions.length > 0 && (
          <TransactionCategorizer
            transactions={transactions}
            appSource="hausmeisterpro"
            onCategorized={(data) => {
              console.log('Kategorisierung abgeschlossen:', data);
            }}
          />
        )}

        {/* Empty State */}
        {!showCategorizer && (
          <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-700">
            <Receipt className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">
              Keine Transaktionen
            </h3>
            <p className="text-gray-500 mb-6">
              Importiere Transaktionen aus deinem Banking oder füge sie manuell hinzu
            </p>
            <label className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer transition-colors">
              <Upload className="w-5 h-5" />
              CSV/XLSX importieren
              <input 
                type="file" 
                accept=".csv,.xlsx" 
                className="hidden" 
                onChange={handleFileUpload}
              />
            </label>
          </div>
        )}
      </div>

      <BottomNav />
      </div>
    </FeatureGate>
  );
}