import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tag, Lock, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentSensitivityLevel({ document, onUpdate }) {
  const [sensitivity, setSensitivity] = useState(document?.sensitivity || 'public');
  const [isUpdating, setIsUpdating] = useState(false);

  const levels = [
    { id: 'public', label: 'Öffentlich', icon: '🌍', color: 'bg-gray-100 text-gray-800' },
    { id: 'internal', label: 'Intern', icon: '🔒', color: 'bg-blue-100 text-blue-800' },
    { id: 'confidential', label: 'Vertraulich', icon: '🔐', color: 'bg-orange-100 text-orange-800' },
    { id: 'secret', label: 'Streng Geheim', icon: '🛡️', color: 'bg-red-100 text-red-800' }
  ];

  const handleSetSensitivity = async (level) => {
    setIsUpdating(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        sensitivity: level
      });
      setSensitivity(level);
      onUpdate?.();
      toast.success(`Empfindlichkeit auf "${level}" gesetzt`);
    } catch (error) {
      toast.error('Fehler beim Aktualisieren');
    } finally {
      setIsUpdating(false);
    }
  };

  const currentLevel = levels.find(l => l.id === sensitivity);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Tag className="w-4 h-4" />
          Empfindlichkeitsstufe
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Current Level */}
        <div className={`p-3 rounded text-center ${currentLevel?.color}`}>
          <p className="text-2xl mb-1">{currentLevel?.icon}</p>
          <p className="text-sm font-bold">{currentLevel?.label}</p>
        </div>

        {/* Level Selector */}
        <div className="grid grid-cols-2 gap-2">
          {levels.map(level => (
            <Button
              key={level.id}
              onClick={() => handleSetSensitivity(level.id)}
              variant={sensitivity === level.id ? 'default' : 'outline'}
              className={`text-xs gap-1 ${sensitivity === level.id ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
              disabled={isUpdating}
            >
              <span>{level.icon}</span>
              {level.label}
            </Button>
          ))}
        </div>

        {/* Access Rules */}
        <div className="p-2 bg-gray-50 rounded text-xs space-y-1">
          <p className="font-bold text-gray-900">Automatische Zugriffsregeln:</p>
          {sensitivity === 'secret' && (
            <p className="text-gray-600">🔴 Nur Admin-Zugriff, erfordert Freigabe</p>
          )}
          {sensitivity === 'confidential' && (
            <p className="text-gray-600">🟠 Limitierter Zugriff, Audit-Logging</p>
          )}
          {sensitivity === 'internal' && (
            <p className="text-gray-600">🔵 Team-Zugriff, Standard-Logging</p>
          )}
          {sensitivity === 'public' && (
            <p className="text-gray-600">🟢 Öffentlich freigebar</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}