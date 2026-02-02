import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, X, Smartphone, Zap } from 'lucide-react';

export default function EnhancedPWAPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const dismissed = localStorage.getItem('pwaDismissed');
    const installed = localStorage.getItem('pwaInstalled');

    if (dismissed || installed) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Show after 30 seconds
      setTimeout(() => {
        setShowPrompt(true);
      }, 30000);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      localStorage.setItem('pwaInstalled', 'true');
      setShowPrompt(false);
    }

    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    localStorage.setItem('pwaDismissed', Date.now().toString());
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
      <Card className="shadow-2xl border-2 border-indigo-600 bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg">📱 HausmeisterPro installieren</h3>
                <p className="text-sm text-gray-600">Schneller Zugriff vom Homescreen</p>
              </div>
            </div>
            <button onClick={handleDismiss} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-green-600" />
              <span>⚡ Blitzschneller Start</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-blue-600" />
              <span>📴 Offline-Modus verfügbar</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-purple-600" />
              <span>🔔 Push-Benachrichtigungen</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleDismiss} variant="outline" className="flex-1">
              Später
            </Button>
            <Button onClick={handleInstall} className="flex-1 bg-indigo-600">
              <Download className="w-4 h-4 mr-2" />
              Installieren
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}