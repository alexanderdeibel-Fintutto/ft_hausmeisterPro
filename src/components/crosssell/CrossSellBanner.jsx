import React from 'react';
import { X, ArrowRight } from 'lucide-react';

export default function CrossSellBanner({ recommendation, onAccept, onDismiss }) {
  const { messaging } = recommendation;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-r from-emerald-900 to-blue-900 text-white p-4 shadow-lg border-t border-emerald-700">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <span className="text-2xl">{messaging.icon || '✨'}</span>
          <div>
            <p className="font-medium text-gray-100">{messaging.headline}</p>
            <p className="text-sm text-gray-300">{messaging.body}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onAccept}
            className="flex items-center gap-2 px-4 py-2 bg-white text-emerald-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            {messaging.cta_text}
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <button 
            onClick={onDismiss} 
            className="p-2 hover:bg-white/10 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}