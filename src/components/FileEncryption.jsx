import React, { useState } from 'react';
import { Lock, Unlock, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function FileEncryption() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const encryptFile = async (file) => {
    if (!password.trim()) {
      toast.error('Passwort erforderlich');
      return;
    }

    try {
      const fileData = await file.arrayBuffer();
      const encoder = new TextEncoder();
      const passwordKey = await crypto.subtle.importKey(
        'raw',
        encoder.encode(password),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const derivedKey = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
        passwordKey,
        256
      );

      const key = await crypto.subtle.importKey(
        'raw',
        derivedKey,
        { name: 'AES-GCM' },
        false,
        ['encrypt']
      );

      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        fileData
      );

      const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
      combined.set(salt);
      combined.set(iv, salt.length);
      combined.set(new Uint8Array(encrypted), salt.length + iv.length);

      return combined;
    } catch (err) {
      toast.error('Verschlüsselung fehlgeschlagen');
      return null;
    }
  };

  return (
    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center gap-2 mb-4">
        <Lock className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-gray-900">Datei-Verschlüsselung</h3>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Verschlüsselungs-Passwort
          </label>
          <div className="flex gap-2">
            <Input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Starkes Passwort wählen"
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            ⚠️ Merke dir das Passwort - es kann nicht zurückgesetzt werden!
          </p>
        </div>

        <div className="p-2 bg-blue-100 rounded text-sm text-blue-900">
          ✓ AES-256 Verschlüsselung
          <br />✓ End-to-End sicher
          <br />✓ Nur du kannst Dateien öffnen
        </div>
      </div>
    </div>
  );
}