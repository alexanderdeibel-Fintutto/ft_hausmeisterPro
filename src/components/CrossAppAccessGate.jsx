import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { AlertCircle, Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CrossAppAccessGate({ 
  resourceId, 
  resourceType, 
  sourceApp, 
  targetApp = sourceApp,
  requiredAction = 'read',
  children,
  fallback = null 
}) {
  const [allowed, setAllowed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('');

  useEffect(() => {
    checkAccess();
  }, [resourceId, sourceApp, targetApp]);

  const checkAccess = async () => {
    try {
      const response = await base44.functions.invoke('accessControlMiddleware', {
        resourceType,
        resourceId,
        sourceApp,
        targetApp,
        requiredAction
      });

      setAllowed(response.data.allowed);
      setReason(response.data.reason);
    } catch (error) {
      console.error('Access check error:', error);
      setAllowed(false);
      setReason('error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-4 text-center text-gray-500">Berechtigungen werden überprüft...</div>;
  }

  if (!allowed) {
    if (fallback) return fallback;

    const reasons = {
      'no_access': 'Du hast keinen Zugriff auf diese Ressource',
      'expired': 'Der Zugriff auf diese Ressource ist abgelaufen',
      'insufficient_permissions': 'Du hast nicht die erforderliche Berechtigung',
      'error': 'Ein Fehler ist aufgetreten'
    };

    return (
      <Card className="p-6 border-red-200 bg-red-50">
        <div className="flex items-start gap-4">
          <Lock className="w-5 h-5 text-red-600 mt-1 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-900">Zugriff verweigert</h3>
            <p className="text-sm text-red-700 mt-2">{reasons[reason] || reasons.error}</p>
            <Button 
              onClick={checkAccess}
              variant="outline"
              size="sm"
              className="mt-4"
            >
              Erneut versuchen
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return children;
}