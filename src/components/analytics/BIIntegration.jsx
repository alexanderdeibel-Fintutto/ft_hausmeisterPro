import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Loader, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function BIIntegration() {
  const [integrations] = useState([
    { name: 'Power BI', status: 'connected', lastSync: '2 min ago', icon: '📊' },
    { name: 'Tableau', status: 'connected', lastSync: '5 min ago', icon: '📈' },
    { name: 'Google Sheets', status: 'disconnected', lastSync: '2 days ago', icon: '📋' },
    { name: 'Looker', status: 'connected', lastSync: '10 min ago', icon: '🔍' }
  ]);

  const [apiKey, setApiKey] = useState('••••••••••••••••');
  const [isExporting, setIsExporting] = useState(false);

  const handleConnect = (name) => {
    toast.success(`${name} verbunden`);
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Daten exportiert');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            BI-Integrationen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {integrations.map((integration, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{integration.icon}</span>
                  <div>
                    <p className="font-medium text-gray-900">{integration.name}</p>
                    <p className="text-gray-500 text-xs">{integration.lastSync}</p>
                  </div>
                </div>
                <Badge className={
                  integration.status === 'connected' ?
                  'bg-green-100 text-green-800 gap-1' :
                  'bg-gray-100 text-gray-800 gap-1'
                }>
                  {integration.status === 'connected' ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <AlertCircle className="w-3 h-3" />
                  )}
                  {integration.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">API Zugriff</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs text-gray-600 mb-2">API Key</p>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                readOnly
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs bg-gray-50"
              />
              <Button
                onClick={() => {
                  navigator.clipboard.writeText('actual-key-here');
                  toast.success('Kopiert');
                }}
                size="sm"
                variant="outline"
                className="text-xs"
              >
                Kopieren
              </Button>
            </div>
          </div>

          <Button
            onClick={handleExportData}
            disabled={isExporting}
            className="w-full gap-2 text-xs"
          >
            {isExporting ? (
              <>
                <Loader className="w-3 h-3 animate-spin" />
                Wird exportiert...
              </>
            ) : (
              <>
                <BarChart3 className="w-3 h-3" />
                In BI-Tool exportieren
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}