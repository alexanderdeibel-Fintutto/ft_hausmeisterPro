import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Save, Globe } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';

export default function UserPreferences() {
  const [prefs, setPrefs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const user = await base44.auth.me();
      const langPrefs = await base44.entities.LanguagePref.filter(
        { user_id: user.id }
      );

      if (langPrefs && langPrefs.length > 0) {
        setPrefs(langPrefs[0]);
      } else {
        setPrefs({
          user_id: user.id,
          language: 'de',
          timezone: 'Europe/Berlin',
          date_format: 'dd.MM.yyyy',
          theme: 'auto',
          notifications_enabled: true,
          email_digest: 'weekly'
        });
      }
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (prefs.id) {
        await base44.entities.LanguagePref.update(prefs.id, prefs);
      } else {
        await base44.entities.LanguagePref.create(prefs);
      }
      toast.success('Einstellungen gespeichert');
      loadPreferences();
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !prefs) return <div>Lädt...</div>;

  return (
    <AuthGuard>
      <FeatureGate requiredTier="free" featureName="Benutzer Einstellungen">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            <Settings className="w-8 h-8" />
            Benutzer Einstellungen
          </h1>

          <div className="space-y-6">
            {/* Language & Localization */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Sprache & Lokalisierung
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sprache
                  </label>
                  <select
                    value={prefs.language}
                    onChange={(e) => setPrefs({ ...prefs, language: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="de">Deutsch</option>
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                    <option value="it">Italiano</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zeitzone
                  </label>
                  <select
                    value={prefs.timezone}
                    onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Europe/Berlin">Berlin (UTC+1)</option>
                    <option value="Europe/London">London (UTC+0)</option>
                    <option value="Europe/Paris">Paris (UTC+1)</option>
                    <option value="America/New_York">New York (UTC-5)</option>
                    <option value="Asia/Tokyo">Tokyo (UTC+9)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Datumsformat
                  </label>
                  <select
                    value={prefs.date_format}
                    onChange={(e) => setPrefs({ ...prefs, date_format: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="dd.MM.yyyy">24.01.2026</option>
                    <option value="MM/dd/yyyy">01/24/2026</option>
                    <option value="yyyy-MM-dd">2026-01-24</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Appearance */}
            <Card>
              <CardHeader>
                <CardTitle>Darstellung</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Theme
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {['light', 'dark', 'auto'].map(theme => (
                      <button
                        key={theme}
                        onClick={() => setPrefs({ ...prefs, theme })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          prefs.theme === theme
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <p className="font-medium text-gray-900 capitalize">{theme}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardHeader>
                <CardTitle>Benachrichtigungen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Benachrichtigungen aktivieren
                  </label>
                  <input
                    type="checkbox"
                    checked={prefs.notifications_enabled}
                    onChange={(e) => setPrefs({ ...prefs, notifications_enabled: e.target.checked })}
                    className="w-4 h-4"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-Mail Zusammenfassung
                  </label>
                  <select
                    value={prefs.email_digest}
                    onChange={(e) => setPrefs({ ...prefs, email_digest: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="daily">Täglich</option>
                    <option value="weekly">Wöchentlich</option>
                    <option value="never">Nie</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex gap-3">
              <Button onClick={handleSave} disabled={saving} className="flex-1 bg-indigo-600">
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Speichert...' : 'Speichern'}
              </Button>
            </div>
          </div>
          </div>
          </div>
          </FeatureGate>
          </AuthGuard>
  );
}