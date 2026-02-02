import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Lock, LockOpen } from 'lucide-react';

export default function DocumentEncryptionStatus({ isEncrypted, className = '' }) {
  if (!isEncrypted) {
    return (
      <Badge variant="outline" className={`flex items-center gap-1 ${className}`}>
        <LockOpen className="w-3 h-3" />
        Nicht verschlüsselt
      </Badge>
    );
  }

  return (
    <Badge className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200 ${className}">
      <Lock className="w-3 h-3" />
      Verschlüsselt
    </Badge>
  );
}