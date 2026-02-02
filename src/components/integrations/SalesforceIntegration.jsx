import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Link, Unlink, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function SalesforceIntegration() {
  const [connected, setConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState('2 hours ago');

  const handleConnect = async () => {
    setSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setConnected(true);
    setSyncing(false);
    toast.success('Salesforce verbunden');
  };

  const handleSync = async () => {
    setSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLastSync('just now');
    setSyncing(false);
    toast.success('Synchronisiert');
  };

  const handleDisconnect = () => {
    setConnected(false);
    toast.success('Getrennt');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Salesforce CRM
          </span>
          {connected && <Badge className="bg-green-100 text-green-800">Verbunden</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!connected ? (
          <>
            <p className="text-xs text-gray-600">
              Verbinden Sie Ihr Salesforce-Konto, um Dokumente automatisch zu synchronisieren.
            </p>
            <Button onClick={handleConnect} disabled={syncing} className="w-full gap-2">
              <Link className="w-4 h-4" />
              {syncing ? 'Wird verbunden...' : 'Mit Salesforce verbinden'}
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-1 text-xs">
              <p className="text-gray-600">Status: <span className="text-green-600 font-bold">Aktiv</span></p>
              <p className="text-gray-600">Letzte Synchronisierung: {lastSync}</p>
              <p className="text-gray-600">Synchronisierte Dokumente: 1,234</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSync} disabled={syncing} className="flex-1 gap-1 text-xs">
                {syncing ? 'Wird synchronisiert...' : 'Jetzt synchronisieren'}
              </Button>
              <Button onClick={handleDisconnect} variant="outline" className="flex-1 gap-1 text-xs">
                <Unlink className="w-3 h-3" />
                Trennen
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}