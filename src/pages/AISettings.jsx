import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AIBudgetOverview } from '@/components/AIBudgetOverview';
import { AIUsageChart } from '@/components/AIUsageChart';
import { AlertCircle, Check, X, Loader2, Save } from 'lucide-react';

export default function AISettings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiTesting, setApiTesting] = useState(false);
  const [apiStatus, setApiStatus] = useState('unknown');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [aiSettings, setAiSettings] = useState({
    provider: 'anthropic',
    default_model: 'claude-sonnet-4-20250514',
    is_enabled: true,
    monthly_budget_eur: 50,
    budget_warning_threshold: 80,
    enable_prompt_caching: true,
    enable_batch_processing: false,
    rate_limit_per_user_hour: 20,
    rate_limit_per_user_day: 100,
    allowed_features: ['chat', 'ocr', 'analysis', 'categorization'],
  });

  const [featureConfigs, setFeatureConfigs] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Check if user is admin
      const currentUser = await base44.auth.me();
      if (currentUser?.role !== 'admin') {
        setError('Nur Admins können AI-Einstellungen ändern');
        setLoading(false);
        return;
      }
      setUser(currentUser);

      // Load AI Settings
      const settings = await base44.entities.AISettings.list();
      if (settings?.length > 0) {
        setAiSettings({ ...aiSettings, ...settings[0] });
      }

      // Load Feature Configs
      const features = await base44.entities.AIFeatureConfig.list();
      setFeatureConfigs(features || []);

      setLoading(false);
    } catch (e) {
      console.error('Error loading data:', e);
      setError(e.message);
      setLoading(false);
    }
  }

  async function saveSettings() {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Get existing settings ID
      const existing = await base44.entities.AISettings.list();
      const settingsId = existing?.[0]?.id;

      if (settingsId) {
        await base44.entities.AISettings.update(settingsId, aiSettings);
      } else {
        await base44.entities.AISettings.create(aiSettings);
      }

      setSuccessMessage('Einstellungen gespeichert');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (e) {
      setError(`Fehler beim Speichern: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function testAPI() {
    setApiTesting(true);
    setApiStatus('testing');

    try {
      const response = await base44.functions.invoke('aiCoreService', {
        action: 'chat',
        prompt: 'Was ist eine Nebenkostenabrechnung? (Antworte mit einem Satz)',
        userId: user?.email,
        featureKey: 'chat',
        systemPrompt: 'Du bist ein hilfreicher Assistent. Antworte kurz.'
      });

      if (response.data?.success) {
        setApiStatus('active');
        setTimeout(() => setApiStatus('unknown'), 5000);
      } else {
        setApiStatus('error');
      }
    } catch (e) {
      console.error('API test error:', e);
      setApiStatus('error');
    } finally {
      setApiTesting(false);
    }
  }

  async function updateFeatureConfig(featureKey, updates) {
    try {
      const feature = featureConfigs.find(f => f.feature_key === featureKey);
      if (feature?.id) {
        await base44.entities.AIFeatureConfig.update(feature.id, updates);
        // Reload features
        const features = await base44.entities.AIFeatureConfig.list();
        setFeatureConfigs(features || []);
        setSuccessMessage('Feature-Konfiguration aktualisiert');
        setTimeout(() => setSuccessMessage(null), 2000);
      }
    } catch (e) {
      setError(`Fehler: ${e.message}`);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            Nur Admins können diese Seite ansehen
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">🤖 KI-Einstellungen</h1>
        <Button onClick={saveSettings} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Speichern
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {successMessage && (
        <Alert className="bg-green-50 border-green-200">
          <Check className="w-4 h-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Budget Overview */}
      <AIBudgetOverview />

      {/* Usage Chart */}
      <AIUsageChart />

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>⚙️ Allgemeine Einstellungen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={aiSettings.is_enabled}
              onCheckedChange={(checked) => setAiSettings({ ...aiSettings, is_enabled: checked })}
            />
            <label className="text-sm font-medium">KI-Features aktiviert</label>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Standard-Modell</label>
            <Select value={aiSettings.default_model} onValueChange={(value) => setAiSettings({ ...aiSettings, default_model: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="claude-haiku-3-5-20241022">🚀 Haiku (schnell, günstig)</SelectItem>
                <SelectItem value="claude-sonnet-4-20250514">⭐ Sonnet (ausgewogen)</SelectItem>
                <SelectItem value="claude-opus-4-20250514">👑 Opus (höchste Qualität)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              checked={aiSettings.enable_prompt_caching}
              onCheckedChange={(checked) => setAiSettings({ ...aiSettings, enable_prompt_caching: checked })}
            />
            <label className="text-sm font-medium">Prompt-Caching (bis zu 90% Ersparnis)</label>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              checked={aiSettings.enable_batch_processing}
              onCheckedChange={(checked) => setAiSettings({ ...aiSettings, enable_batch_processing: checked })}
            />
            <label className="text-sm font-medium">Batch-Verarbeitung (für Bulk-Ops)</label>
          </div>
        </CardContent>
      </Card>

      {/* Budget & Limits */}
      <Card>
        <CardHeader>
          <CardTitle>💰 Budget & Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium block mb-2">Monatliches Budget (€)</label>
              <Input
                type="number"
                min="0"
                max="1000"
                value={aiSettings.monthly_budget_eur}
                onChange={(e) => setAiSettings({ ...aiSettings, monthly_budget_eur: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-2">Warnung bei (%) </label>
              <Input
                type="number"
                min="50"
                max="100"
                value={aiSettings.budget_warning_threshold}
                onChange={(e) => setAiSettings({ ...aiSettings, budget_warning_threshold: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t">
            <h3 className="font-medium">Rate-Limits pro User:</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">Pro Stunde</label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={aiSettings.rate_limit_per_user_hour}
                  onChange={(e) => setAiSettings({ ...aiSettings, rate_limit_per_user_hour: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Pro Tag</label>
                <Input
                  type="number"
                  min="1"
                  max="500"
                  value={aiSettings.rate_limit_per_user_day}
                  onChange={(e) => setAiSettings({ ...aiSettings, rate_limit_per_user_day: parseInt(e.target.value) })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>🎛️ Feature-Konfiguration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-3 px-2">Feature</th>
                  <th className="text-center py-3 px-2">Aktiv</th>
                  <th className="text-left py-3 px-2">Modell</th>
                  <th className="text-center py-3 px-2">Max Tokens</th>
                  <th className="text-left py-3 px-2">Min. Abo</th>
                </tr>
              </thead>
              <tbody>
                {featureConfigs.map((feature) => (
                  <tr key={feature.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-2 font-medium">{feature.display_name}</td>
                    <td className="py-3 px-2 text-center">
                      <Checkbox
                        checked={feature.is_enabled}
                        onCheckedChange={(checked) => updateFeatureConfig(feature.feature_key, { is_enabled: checked })}
                      />
                    </td>
                    <td className="py-3 px-2">
                      <Select value={feature.preferred_model} onValueChange={(value) => updateFeatureConfig(feature.feature_key, { preferred_model: value })}>
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="claude-haiku-3-5-20241022">Haiku</SelectItem>
                          <SelectItem value="claude-sonnet-4-20250514">Sonnet</SelectItem>
                          <SelectItem value="claude-opus-4-20250514">Opus</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3 px-2">
                      <Input
                        type="number"
                        value={feature.max_tokens}
                        onChange={(e) => updateFeatureConfig(feature.feature_key, { max_tokens: parseInt(e.target.value) })}
                        className="w-20 h-8 text-center"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <Select value={feature.requires_subscription} onValueChange={(value) => updateFeatureConfig(feature.feature_key, { requires_subscription: value })}>
                        <SelectTrigger className="w-24 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="starter">Starter</SelectItem>
                          <SelectItem value="pro">Pro</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>🔑 API-Konfiguration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted rounded">
            <div>
              <div className="text-sm font-medium">Anthropic API-Key</div>
              <div className="text-xs text-muted-foreground mt-1">sk-ant-••••••••••••••••</div>
            </div>
            <div className="flex items-center gap-2">
              {apiStatus === 'active' && <Check className="w-5 h-5 text-green-600" />}
              {apiStatus === 'error' && <X className="w-5 h-5 text-red-600" />}
              {apiStatus === 'testing' && <Loader2 className="w-5 h-5 animate-spin" />}
              <span className="text-xs text-muted-foreground">
                {apiStatus === 'active' && 'Verbunden'}
                {apiStatus === 'error' && 'Fehler'}
                {apiStatus === 'testing' && 'Prüfe...'}
                {apiStatus === 'unknown' && 'Unbekannt'}
              </span>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Letzter Check: vor 5 Minuten
          </div>

          <Button onClick={testAPI} disabled={apiTesting} variant="outline" className="w-full gap-2">
            {apiTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            API-Verbindung testen
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}