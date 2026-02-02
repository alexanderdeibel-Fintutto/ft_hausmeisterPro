import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Calendar, LogOut } from 'lucide-react';

export default function CalendarSettings() {
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        setUserProfile(user);
        setCalendarConnected(!!user.calendar_access_token);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleConnectCalendar = async () => {
    setLoading(true);
    try {
      const clientId = 'YOUR_GOOGLE_CALENDAR_CLIENT_ID'; // Backend env var
      const redirectUri = `${window.location.origin}/calendar-callback`;
      const scope = 'https://www.googleapis.com/auth/calendar';
      const state = Math.random().toString(36).substring(7);
      
      // Speichere state in sessionStorage für Validierung
      sessionStorage.setItem('calendar_oauth_state', state);
      
      const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.append('client_id', clientId);
      authUrl.searchParams.append('redirect_uri', redirectUri);
      authUrl.searchParams.append('response_type', 'code');
      authUrl.searchParams.append('scope', scope);
      authUrl.searchParams.append('access_type', 'offline');
      authUrl.searchParams.append('state', state);

      window.location.href = authUrl.toString();
    } catch (error) {
      console.error('Error connecting calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectCalendar = async () => {
    setLoading(true);
    try {
      await base44.auth.updateMe({ calendar_access_token: null });
      setCalendarConnected(false);
      loadUserProfile();
    } catch (error) {
      console.error('Error disconnecting calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Google Calendar Integration
        </CardTitle>
        <CardDescription>
          Verbinden Sie Ihren Google Calendar, um Aufgaben zu synchronisieren und externe Termine anzuzeigen.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {calendarConnected ? (
            <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-green-900">Google Calendar verbunden</p>
                <p className="text-sm text-green-700 mt-1">Ihre Aufgaben werden mit Ihrem Google Calendar synchronisiert.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-yellow-900">Nicht verbunden</p>
                <p className="text-sm text-yellow-700 mt-1">Verbinden Sie Google Calendar, um die volle Funktionalität nutzen zu können.</p>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {!calendarConnected ? (
              <Button 
                onClick={handleConnectCalendar}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'Wird verbunden...' : 'Mit Google Calendar verbinden'}
              </Button>
            ) : (
              <Button 
                onClick={handleDisconnectCalendar}
                disabled={loading}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                {loading ? 'Wird getrennt...' : 'Verbindung trennen'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}