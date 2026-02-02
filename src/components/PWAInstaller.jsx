import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      toast.success('App installiert! Du kannst sie jetzt offline verwenden.');
    }

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <Card className="fixed bottom-6 left-6 w-80 bg-gradient-to-br from-blue-50 to-indigo-50 z-40 shadow-lg border-indigo-200">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-gray-900">App installieren</h3>
          <button
            onClick={() => setShowPrompt(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Installiere die App auf deinem Gerät für schnelleren Zugriff und Offline-Nutzung.
        </p>

        <div className="flex gap-2">
          <Button
            onClick={handleInstall}
            className="flex-1 bg-indigo-600"
          >
            <Download className="w-4 h-4 mr-1" />
            Installieren
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowPrompt(false)}
            className="flex-1"
          >
            Später
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}