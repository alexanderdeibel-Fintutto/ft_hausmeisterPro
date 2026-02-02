import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Check, Copy } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function TwoFactorAuth() {
  const [step, setStep] = useState('setup'); // setup, confirm, enabled
  const [secret, setSecret] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const setupTwoFactor = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('setupTwoFactor', {});
      setSecret(response.data.secret);
      setQrCode(response.data.qrCode);
      setStep('confirm');
    } catch (err) {
      toast.error('Fehler beim Setup: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const confirmTwoFactor = async () => {
    if (!code.trim()) {
      toast.error('Code erforderlich');
      return;
    }

    setLoading(true);
    try {
      await base44.functions.invoke('confirmTwoFactor', {
        secret,
        code
      });
      setStep('enabled');
      toast.success('2FA aktiviert!');
    } catch (err) {
      toast.error('Ungültiger Code');
    } finally {
      setLoading(false);
    }
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    toast.success('Secret kopiert');
  };

  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-green-600" />
          Zwei-Faktor-Authentifizierung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {step === 'setup' && (
          <>
            <p className="text-gray-700 text-sm">
              Erhöhe die Sicherheit deines Kontos mit 2FA.
            </p>
            <Button onClick={setupTwoFactor} disabled={loading} className="w-full bg-green-600">
              {loading ? 'Wird vorbereitet...' : '2FA aktivieren'}
            </Button>
          </>
        )}

        {step === 'confirm' && (
          <>
            <div className="p-3 bg-white rounded border border-green-200">
              <p className="text-xs font-medium text-gray-600 mb-2">QR-Code scannen oder Secret verwenden:</p>
              {qrCode && (
                <img src={qrCode} alt="2FA QR Code" className="w-32 h-32 mx-auto mb-3" />
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={secret}
                  readOnly
                  className="flex-1 px-2 py-1 text-xs font-mono bg-gray-100 rounded border"
                />
                <button onClick={copySecret} className="p-1 hover:bg-gray-200 rounded">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                6-stelligen Code eingeben
              </label>
              <Input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength="6"
                className="text-center font-mono text-lg"
              />
            </div>

            <Button
              onClick={confirmTwoFactor}
              disabled={loading || code.length !== 6}
              className="w-full bg-green-600"
            >
              {loading ? 'Verifiziere...' : 'Verifizieren'}
            </Button>
          </>
        )}

        {step === 'enabled' && (
          <div className="p-4 bg-green-100 rounded border border-green-300 text-center">
            <Check className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="font-semibold text-green-900">2FA ist aktiviert!</p>
            <p className="text-sm text-green-800 mt-1">
              Du benötigst jetzt einen Code von deiner Authenticator App zum Anmelden.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}