import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, X, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches || 
                      window.navigator.standalone;
    setIsStandalone(standalone);

    // Check if iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(iOS);

    // Check if prompt was dismissed
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    const lastDismissed = dismissed ? new Date(dismissed) : null;
    const daysSinceDismissed = lastDismissed 
      ? (new Date() - lastDismissed) / (1000 * 60 * 60 * 24) 
      : 999;

    // Listen for install prompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Show prompt if not dismissed recently
      if (!standalone && daysSinceDismissed > 7) {
        setTimeout(() => setShowPrompt(true), 3000);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Show iOS prompt
    if (iOS && !standalone && daysSinceDismissed > 7) {
      setTimeout(() => setShowPrompt(true), 3000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt && !isIOS) return;

    if (isIOS) {
      // iOS instructions are shown in the prompt
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
    
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', new Date().toISOString());
  };

  if (isStandalone || !showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96"
      >
        <Card className="shadow-2xl border-2 border-blue-500">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Smartphone className="w-6 h-6 text-blue-600" />
              </div>
              
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">
                  App installieren
                </h3>
                
                {isIOS ? (
                  <div className="text-sm text-gray-600 space-y-2">
                    <p>Für schnellen Zugriff installieren:</p>
                    <ol className="list-decimal list-inside text-xs space-y-1">
                      <li>Tippen Sie auf das Teilen-Symbol</li>
                      <li>Scrollen Sie zu "Zum Home-Bildschirm"</li>
                      <li>Tippen Sie auf "Hinzufügen"</li>
                    </ol>
                  </div>
                ) : (
                  <p className="text-sm text-gray-600">
                    Installieren Sie die App für schnellen Zugriff und Offline-Nutzung
                  </p>
                )}

                <div className="flex gap-2 mt-3">
                  {!isIOS && (
                    <Button 
                      size="sm" 
                      onClick={handleInstallClick}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Installieren
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={handleDismiss}
                  >
                    Später
                  </Button>
                </div>
              </div>

              <button
                onClick={handleDismiss}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}