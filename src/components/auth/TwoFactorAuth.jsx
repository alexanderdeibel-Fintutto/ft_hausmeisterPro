import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Key, Mail, Smartphone } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function TwoFactorAuth() {
  const [enabled, setEnabled] = useState(() => {
    return localStorage.getItem('2faEnabled') === 'true';
  });
  const [method, setMethod] = useState('email'); // email or sms
  const [verificationCode, setVerificationCode] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);

  const send2FACode = async () => {
    try {
      const user = await base44.auth.me();
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      if (method === 'email') {
        await base44.integrations.Core.SendEmail({
          to: user.email,
          subject: 'HausmeisterPro - Sicherheitscode',
          body: `Dein Sicherheitscode: ${code}\n\nDieser Code ist 5 Minuten gültig.`
        });
      }
      
      // Store code temporarily (in production, use secure backend)
      sessionStorage.setItem('2faCode', code);
      sessionStorage.setItem('2faExpiry', (Date.now() + 5 * 60 * 1000).toString());
      
      toast.success('✅ Sicherheitscode gesendet');
      setPendingVerification(true);
    } catch (error) {
      toast.error('Code konnte nicht gesendet werden');
    }
  };

  const verify2FACode = () => {
    const storedCode = sessionStorage.getItem('2faCode');
    const expiry = parseInt(sessionStorage.getItem('2faExpiry') || '0');
    
    if (Date.now() > expiry) {
      toast.error('Code abgelaufen');
      setPendingVerification(false);
      return;
    }
    
    if (verificationCode === storedCode) {
      setEnabled(true);
      localStorage.setItem('2faEnabled', 'true');
      sessionStorage.removeItem('2faCode');
      sessionStorage.removeItem('2faExpiry');
      toast.success('🔐 2FA aktiviert!');
      setPendingVerification(false);
    } else {
      toast.error('Falscher Code');
    }
  };

  const disable2FA = () => {
    setEnabled(false);
    localStorage.setItem('2faEnabled', 'false');
    toast.success('2FA deaktiviert');
  };

  return (
    <Card>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-indigo-600" />
          <div>
            <h3 className="text-xl font-bold">🔐 Zwei-Faktor-Authentifizierung</h3>
            <p className="text-sm text-gray-600">Erhöhte Sicherheit für deinen Account</p>
          </div>
        </div>

        {!enabled ? (
          <div className="space-y-4">
            <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
              <p className="text-sm text-yellow-800">
                ⚠️ <strong>Empfohlen:</strong> 2FA schützt deinen Account vor unbefugtem Zugriff.
              </p>
            </div>

            {!pendingVerification ? (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Verifizierungsmethode</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setMethod('email')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        method === 'email' 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <Mail className="w-6 h-6 mx-auto mb-2 text-indigo-600" />
                      <p className="text-sm font-medium">E-Mail</p>
                    </button>
                    <button
                      onClick={() => setMethod('sms')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        method === 'sms' 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <Smartphone className="w-6 h-6 mx-auto mb-2 text-indigo-600" />
                      <p className="text-sm font-medium">SMS</p>
                      <p className="text-xs text-gray-500 mt-1">(Bald)</p>
                    </button>
                  </div>
                </div>

                <Button
                  onClick={send2FACode}
                  disabled={method === 'sms'}
                  className="w-full bg-indigo-600"
                >
                  <Key className="w-4 h-4 mr-2" />
                  Code senden & aktivieren
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Verifizierungscode eingeben
                  </label>
                  <Input
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="123456"
                    className="text-center text-2xl tracking-widest"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Code wurde per {method === 'email' ? 'E-Mail' : 'SMS'} gesendet
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPendingVerification(false)}
                    className="flex-1"
                  >
                    Abbrechen
                  </Button>
                  <Button
                    onClick={verify2FACode}
                    disabled={verificationCode.length !== 6}
                    className="flex-1 bg-green-600"
                  >
                    Bestätigen
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded">
              <p className="text-sm text-green-800 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <strong>✓ Aktiv:</strong> Dein Account ist durch 2FA geschützt
              </p>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                📧 Methode: <strong className="capitalize">{method}</strong>
              </p>
            </div>

            <Button
              onClick={disable2FA}
              variant="outline"
              className="w-full text-red-600 border-red-600 hover:bg-red-50"
            >
              2FA deaktivieren
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}