import React, { useEffect, useState } from 'react';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSubscription } from './hooks';
import confetti from 'canvas-confetti';

export default function SuccessPage() {
  const { refresh, tier } = useSubscription();
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const [appId, setAppId] = useState(null);

  useEffect(() => {
    // Read URL params
    const params = new URLSearchParams(window.location.search);
    const session = params.get('session_id');
    const app = params.get('app') || params.get('app_id');
    
    setSessionId(session);
    setAppId(app);

    // Refresh subscription status
    refresh();

    // Confetti animation
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#9333ea', '#ec4899', '#f59e0b']
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#9333ea', '#ec4899', '#f59e0b']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    // Wait a bit before showing content
    setTimeout(() => setLoading(false), 1500);
  }, [refresh]);

  const tierName = tier ? tier.charAt(0).toUpperCase() + tier.slice(1) : 'Premium';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Aktiviere dein Abo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>

        <h1 className="text-3xl font-bold mb-2">
          Willkommen bei {tierName}!
        </h1>

        <p className="text-gray-600 mb-8">
          Dein Abo wurde erfolgreich aktiviert. Du kannst jetzt alle Premium-Funktionen nutzen.
        </p>

        <div className="space-y-3">
          <Button
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            size="lg"
            onClick={() => window.location.href = '/'}
          >
            Zur App
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => window.location.href = '/settings/subscription'}
          >
            Abo-Einstellungen
          </Button>
        </div>

        {sessionId && (
          <p className="text-xs text-gray-400 mt-6">
            Session ID: {sessionId.slice(0, 20)}...
          </p>
        )}
      </Card>
    </div>
  );
}