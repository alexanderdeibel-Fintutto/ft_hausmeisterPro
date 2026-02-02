/**
 * Access Gate - Wrapper für geschützte Bereiche
 * Prüft Zugang und zeigt entsprechende UI
 */

import { useAccess } from './hooks/useAccess';
import { Loader2, Lock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function AccessGate({ 
  children, 
  requiredRole = null,
  requiredAccessType = null,
  fallback = null 
}) {
  const { hasAccess, loading, error, role, accessType } = useAccess();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Fehler beim Laden</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Neu laden
          </Button>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Kein Zugang</h2>
          <p className="text-gray-600 mb-4">
            Sie haben keinen Zugang zu HausmeisterPro.
          </p>
          <Button onClick={() => navigate('/billing')}>
            Abo abschließen
          </Button>
        </div>
      </div>
    );
  }

  // Rollen-Prüfung
  if (requiredRole && role !== requiredRole) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Zugriff verweigert</h2>
          <p className="text-gray-600 mb-4">
            Sie haben nicht die erforderlichen Berechtigungen.
          </p>
          <Button onClick={() => navigate('/dashboard')}>
            Zum Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Access-Type Prüfung
  if (requiredAccessType && accessType !== requiredAccessType) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Falscher Zugangstyp</h2>
          <p className="text-gray-600 mb-4">
            Dieser Bereich ist für Ihren Zugangstyp nicht verfügbar.
          </p>
          <Button onClick={() => navigate('/dashboard')}>
            Zum Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return children;
}