import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Zap, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AccessRestrictions({ share, onRestrictionsUpdated }) {
  const [restrictions, setRestrictions] = useState(share?.restrictions || {});
  const [ipWhitelist, setIpWhitelist] = useState(share?.restrictions?.ipWhitelist || []);
  const [newIp, setNewIp] = useState('');
  const [timeRestriction, setTimeRestriction] = useState(share?.restrictions?.timeRestriction || {
    enabled: false,
    startTime: '09:00',
    endTime: '17:00',
    timezone: 'Europe/Berlin'
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleAddIp = () => {
    if (!newIp) {
      toast.error('IP-Adresse erforderlich');
      return;
    }

    if (!isValidIP(newIp)) {
      toast.error('Ungültige IP-Adresse');
      return;
    }

    if (ipWhitelist.includes(newIp)) {
      toast.error('IP bereits hinzugefügt');
      return;
    }

    setIpWhitelist([...ipWhitelist, newIp]);
    setNewIp('');
  };

  const handleRemoveIp = (ip) => {
    setIpWhitelist(ipWhitelist.filter(i => i !== ip));
  };

  const isValidIP = (ip) => {
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    return ipv4Regex.test(ip);
  };

  const handleSaveRestrictions = async () => {
    if (!share) return;

    setIsSaving(true);
    try {
      const updatedRestrictions = {
        ipWhitelist,
        timeRestriction,
        enabledAt: new Date().toISOString()
      };

      await base44.asServiceRole.entities.DocumentShare.update(share.id, {
        restrictions: updatedRestrictions
      });

      toast.success('Beschränkungen gespeichert');
      onRestrictionsUpdated?.();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Zugriffsbeschränkungen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* IP Whitelist */}
        <div className="space-y-3 p-3 bg-gray-50 rounded">
          <div className="text-sm font-medium text-gray-700">IP-Whitelist</div>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="z.B. 192.168.1.1"
              value={newIp}
              onChange={(e) => setNewIp(e.target.value)}
              className="text-sm"
            />
            <Button
              onClick={handleAddIp}
              size="sm"
              variant="outline"
              className="gap-1"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {ipWhitelist.length > 0 && (
            <div className="space-y-1">
              {ipWhitelist.map(ip => (
                <div key={ip} className="flex items-center justify-between p-2 bg-white rounded border text-xs">
                  <code className="text-gray-700">{ip}</code>
                  <Button
                    onClick={() => handleRemoveIp(ip)}
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                  >
                    <Trash2 className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Time Restriction */}
        <div className="space-y-3 p-3 bg-gray-50 rounded">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={timeRestriction.enabled}
              onChange={(e) => setTimeRestriction({
                ...timeRestriction,
                enabled: e.target.checked
              })}
            />
            <span className="text-sm font-medium text-gray-700">Zeitbasierte Beschränkung</span>
          </label>

          {timeRestriction.enabled && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600">Startzeit</label>
                <Input
                  type="time"
                  value={timeRestriction.startTime}
                  onChange={(e) => setTimeRestriction({
                    ...timeRestriction,
                    startTime: e.target.value
                  })}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">Endzeit</label>
                <Input
                  type="time"
                  value={timeRestriction.endTime}
                  onChange={(e) => setTimeRestriction({
                    ...timeRestriction,
                    endTime: e.target.value
                  })}
                  className="text-sm"
                />
              </div>
            </div>
          )}
        </div>

        <Button
          onClick={handleSaveRestrictions}
          disabled={isSaving}
          className="w-full"
        >
          {isSaving ? 'Speichert...' : 'Speichern'}
        </Button>
      </CardContent>
    </Card>
  );
}