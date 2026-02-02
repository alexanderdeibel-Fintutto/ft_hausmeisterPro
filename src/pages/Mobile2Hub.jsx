import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Smartphone } from 'lucide-react';
import NativeBiometrics from '../components/mobile/NativeBiometrics';

export default function Mobile2Hub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Smartphone className="w-8 h-8 text-blue-600" />
          Mobile 2.0
        </h1>
        <p className="text-gray-600 mt-1">Native Performance, Biometric Auth & PWA+</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <NativeBiometrics />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">PWA Enhancements</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-gray-600 space-y-1">
            <p>✓ Native App Shell</p>
            <p>✓ Background Sync Pro</p>
            <p>✓ Push Notifications+</p>
            <p>✓ Offline-First Storage</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}