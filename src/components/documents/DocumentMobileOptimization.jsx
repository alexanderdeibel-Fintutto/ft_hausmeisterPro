import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Smartphone, Download, Share2, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentMobileOptimization({ document }) {
  const [mobileSettings, setMobileSettings] = useState({
    optimizeForMobile: true,
    enableOfflineAccess: true,
    autoCompress: true,
    preferredFormat: 'pdf',
    syncOnWiFiOnly: false
  });
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      // Simulate optimization
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Dokument für Mobile optimiert');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleDownloadOffline = async () => {
    toast.info('Offline-Download wird vorbereitet...');
    // Simulate offline download
    setTimeout(() => toast.success('Bereit für Offline-Zugriff'), 1000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          Mobile Optimierung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Settings */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={mobileSettings.optimizeForMobile}
              onChange={(checked) =>
                setMobileSettings({ ...mobileSettings, optimizeForMobile: checked })
              }
            />
            <span className="text-xs text-gray-700">Mobile-Ansicht optimieren</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={mobileSettings.enableOfflineAccess}
              onChange={(checked) =>
                setMobileSettings({ ...mobileSettings, enableOfflineAccess: checked })
              }
            />
            <span className="text-xs text-gray-700">Offline-Zugriff aktivieren</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={mobileSettings.autoCompress}
              onChange={(checked) =>
                setMobileSettings({ ...mobileSettings, autoCompress: checked })
              }
            />
            <span className="text-xs text-gray-700">Automatisch komprimieren</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={mobileSettings.syncOnWiFiOnly}
              onChange={(checked) =>
                setMobileSettings({ ...mobileSettings, syncOnWiFiOnly: checked })
              }
            />
            <span className="text-xs text-gray-700">Nur über WiFi synchronisieren</span>
          </label>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={handleOptimize}
            disabled={isOptimizing}
            size="sm"
            className="gap-1 text-xs"
          >
            <Eye className="w-3 h-3" />
            Optimieren
          </Button>
          <Button
            onClick={handleDownloadOffline}
            size="sm"
            variant="outline"
            className="gap-1 text-xs"
          >
            <Download className="w-3 h-3" />
            Offline
          </Button>
        </div>

        {/* Info */}
        <div className="space-y-2 p-3 bg-blue-50 rounded text-xs text-blue-800">
          <div className="flex items-start gap-2">
            <Smartphone className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p><strong>Mobile-Ready:</strong> Optimiert für iOS und Android</p>
              <p className="mt-1"><strong>Größe:</strong> {Math.round(document?.file_size / 1024 / 1024)} MB</p>
              <p className="mt-1"><strong>Format:</strong> {document?.mime_type}</p>
            </div>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-1">
          {mobileSettings.optimizeForMobile && (
            <Badge className="text-xs bg-green-100 text-green-800">Mobile-Optimiert</Badge>
          )}
          {mobileSettings.enableOfflineAccess && (
            <Badge className="text-xs bg-blue-100 text-blue-800">Offline-Ready</Badge>
          )}
          {mobileSettings.autoCompress && (
            <Badge className="text-xs bg-purple-100 text-purple-800">Komprimiert</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}