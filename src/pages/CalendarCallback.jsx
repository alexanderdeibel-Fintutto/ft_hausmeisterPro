import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Loader } from 'lucide-react';

export default function CalendarCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const state = params.get('state');

      if (!code) {
        setError('Authentifizierungscode nicht gefunden.');
        setTimeout(() => navigate(createPageUrl('Settings')), 2000);
        return;
      }

      // Backend-Funktion aufrufen, um Token auszutauschen
      const response = await base44.functions.invoke('exchangeCalendarCode', {
        code,
        state
      });

      if (response.data.success) {
        // Kurz erfolgreich anzeigen, dann zu Settings redirect
        setTimeout(() => navigate(createPageUrl('Settings')), 1500);
      } else {
        setError(response.data.error || 'Fehler beim Verbinden des Kalenders.');
        setTimeout(() => navigate(createPageUrl('Settings')), 2000);
      }
    } catch (err) {
      console.error('Callback error:', err);
      setError('Fehler beim Verbinden des Kalenders.');
      setTimeout(() => navigate(createPageUrl('Settings')), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center max-w-md">
        {error ? (
          <>
            <div className="text-red-600 mb-4">
              <p className="text-lg font-semibold">❌ Fehler</p>
              <p className="text-sm mt-2">{error}</p>
            </div>
          </>
        ) : (
          <>
            <Loader className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
            <p className="font-semibold text-gray-900">Verbinde Google Calendar...</p>
            <p className="text-sm text-gray-600 mt-2">Bitte warten Sie...</p>
          </>
        )}
      </div>
    </div>
  );
}