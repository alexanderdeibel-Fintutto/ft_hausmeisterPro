import React from 'react';
import { X, ArrowRight, Sparkles } from 'lucide-react';

export default function CrossSellModal({ recommendation, onAccept, onDismiss }) {
  const { messaging, personalization } = recommendation;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-700">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 to-blue-900 p-6 text-white">
          <button 
            onClick={onDismiss}
            className="absolute top-4 right-4 p-1 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-2xl">
              {messaging.icon || '✨'}
            </div>
            <Sparkles className="w-6 h-6 text-yellow-400" />
          </div>
          
          <h2 className="text-2xl font-bold mb-2">{messaging.headline}</h2>
          
          {personalization?.user_name && (
            <p className="text-white/80 text-sm">
              Speziell für dich, {personalization.user_name}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-300 mb-6">{messaging.body}</p>
          
          {/* Personalisierte Vorteile */}
          {(personalization?.savings_amount || personalization?.time_savings) && (
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 mb-6">
              <p className="font-medium text-green-400 mb-2">Dein Vorteil:</p>
              <ul className="space-y-1 text-sm text-green-300">
                {personalization.savings_amount && (
                  <li>💰 Spare {personalization.savings_amount}€</li>
                )}
                {personalization.time_savings && (
                  <li>⏱️ Spare {personalization.time_savings}</li>
                )}
                {personalization.specific_benefit && (
                  <li>✅ {personalization.specific_benefit}</li>
                )}
              </ul>
            </div>
          )}

          {/* CTAs */}
          <div className="space-y-3">
            <button
              onClick={onAccept}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-700 hover:to-blue-700 transition-all"
            >
              {messaging.cta_text}
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <button
              onClick={onDismiss}
              className="w-full px-6 py-2 text-gray-400 text-sm hover:text-gray-300 transition-colors"
            >
              {messaging.dismiss_text || 'Vielleicht später'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}