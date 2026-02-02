import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

const HELP_CONTENT = {
  invoice_amount: 'Der Gesamtbetrag der Rechnung einschließlich aller Positionen und Steuern.',
  due_date: 'Das Datum, bis zu dem die Rechnung bezahlt sein muss.',
  invoice_number: 'Eine eindeutige Nummer zur Identifikation dieser Rechnung.',
  payment_status: 'Der aktuelle Status: Offen, teilweise bezahlt oder bezahlt.',
  default_help: 'Weitere Informationen finden Sie in unserer Dokumentation.'
};

export default function ContextualHelp({ fieldId, children }) {
  const [showHelp, setShowHelp] = useState(false);
  const content = HELP_CONTENT[fieldId] || HELP_CONTENT.default_help;

  return (
    <div className="relative inline-block">
      {children}
      <button
        onClick={() => setShowHelp(!showHelp)}
        className="ml-1 inline-flex text-gray-400 hover:text-gray-600 transition-colors"
        aria-label="Hilfe"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {/* Tooltip */}
      {showHelp && (
        <div className="absolute right-0 mt-2 w-64 bg-gray-900 text-white text-sm rounded-lg shadow-lg p-3 z-50 animate-in fade-in">
          <div className="flex items-start justify-between gap-2">
            <p>{content}</p>
            <button
              onClick={() => setShowHelp(false)}
              className="flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}