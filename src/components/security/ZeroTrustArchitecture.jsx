import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Lock } from 'lucide-react';

export default function ZeroTrustArchitecture() {
  const checks = [
    { id: 1, name: 'Device Verified', status: 'pass', detail: 'MDM compliant' },
    { id: 2, name: 'Identity Verified', status: 'pass', detail: 'MFA enabled' },
    { id: 3, name: 'Network Secure', status: 'pass', detail: 'VPN tunnel' },
    { id: 4, name: 'Data Encrypted', status: 'pass', detail: 'AES-256' },
    { id: 5, name: 'Session Valid', status: 'warning', detail: '2 min remaining' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lock className="w-4 h-4 text-blue-600" />
          Zero-Trust Verification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {checks.map(check => (
          <div key={check.id} className="p-1.5 bg-gray-50 rounded text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              {check.status === 'pass' ? (
                <CheckCircle className="w-3 h-3 text-green-600" />
              ) : (
                <AlertCircle className="w-3 h-3 text-yellow-600" />
              )}
              <span className="font-medium">{check.name}</span>
            </div>
            <Badge variant="outline" className="text-xs">{check.detail}</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}