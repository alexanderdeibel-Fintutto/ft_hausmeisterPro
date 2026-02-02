import React, { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import MietrechtChat from '../ai/MietrechtChat';
import FeatureGate from './FeatureGate';

/**
 * Floating Chat Widget für Mietrecht-Assistent
 * Mobile-optimiert mit Responsive-Design
 */
export default function MietrechtChatWidget({ 
  userType = null,
  contextData = null 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <FeatureGate requiredTier="pro" featureName="Mietrecht Assistent">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-4 md:bottom-6 md:right-6 w-14 h-14 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-full shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-transform z-40"
          title="Mietrecht Assistent öffnen"
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </button>
      ) : (
        <div className={`fixed z-40 shadow-2xl rounded-lg bg-white ${
          isMobile 
            ? 'inset-0 bottom-0 w-full rounded-t-lg' 
            : 'bottom-20 right-4 md:bottom-6 md:right-6 w-full max-w-md h-[600px]'
        }`}>
          <div className="relative h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-indigo-600 text-white rounded-t-lg border-b">
              <h3 className="font-semibold text-sm">Mietrecht Assistent</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-indigo-700 p-1 rounded transition-colors"
                title="Schließen"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Chat */}
            <div className="flex-1 overflow-hidden">
              <MietrechtChat />
            </div>
          </div>
        </div>
      )}
    </FeatureGate>
  );
}