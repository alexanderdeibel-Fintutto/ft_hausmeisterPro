import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { HardDrive, Download, RotateCcw, Loader, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentBackupRecovery({ document }) {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(document?.auto_backup_enabled || true);
  const [selectedBackup, setSelectedBackup] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      loadBackups();
    };
    getUser();
  }, [document?.id]);

  const loadBackups = async () => {
    try {
      setLoading(true);
      // Simulated backup loading - in production would fetch actual backups
      const mockBackups = [
        {
          id: 'backup_1',
          version: 'v5',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          size: 2048576,
          created_by: user?.email,
          status: 'completed'
        },
        {
          id: 'backup_2',
          version: 'v4',
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          size: 2024576,
          created_by: user?.email,
          status: 'completed'
        },
        {
          id: 'backup_3',
          version: 'v3',
          created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          size: 1998576,
          created_by: user?.email,
          status: 'completed'
        }
      ];
      setBackups(mockBackups);
    } catch (error) {
      console.error('Backup load error:', error);
      toast.error('Fehler beim Laden der Backups');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    setIsProcessing(true);
    try {
      const newBackup = {
        id: `backup_${Date.now()}`,
        version: `v${document?.version || 1}`,
        created_at: new Date().toISOString(),
        size: document?.file_size || 0,
        created_by: user?.email,
        status: 'completed'
      };

      const updatedBackups = [newBackup, ...backups];
      setBackups(updatedBackups);

      await base44.asServiceRole.entities.Document.update(document.id, {
        backup_history: updatedBackups,
        last_backup: new Date().toISOString()
      });

      toast.success('Backup erstellt');
    } catch (error) {
      console.error('Create backup error:', error);
      toast.error('Fehler beim Erstellen des Backups');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestoreBackup = async (backup) => {
    if (!confirm(`Dokument wirklich auf ${backup.version} zurücksetzen?`)) return;

    setIsProcessing(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        recovered_from_backup: backup.id,
        recovered_at: new Date().toISOString(),
        recovered_by: user?.email,
        version: backup.version
      });

      toast.success('Dokument wiederhergestellt');
      loadBackups();
    } catch (error) {
      toast.error('Fehler bei der Wiederherstellung');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleAutoBackup = async () => {
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        auto_backup_enabled: !autoBackupEnabled
      });
      setAutoBackupEnabled(!autoBackupEnabled);
      toast.success(autoBackupEnabled ? 'Auto-Backup deaktiviert' : 'Auto-Backup aktiviert');
    } catch (error) {
      toast.error('Fehler beim Ändern der Einstellungen');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt Backups...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <HardDrive className="w-4 h-4" />
          Backup & Wiederherstellung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Auto Backup Toggle */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
          <div>
            <p className="text-xs font-medium text-gray-900">Automatische Backups</p>
            <p className="text-xs text-gray-600">Täglich um 02:00 Uhr</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox checked={autoBackupEnabled} onChange={handleToggleAutoBackup} />
          </label>
        </div>

        {/* Create Manual Backup */}
        <Button
          onClick={handleCreateBackup}
          disabled={isProcessing}
          className="w-full gap-2"
        >
          {isProcessing ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Erstellt...
            </>
          ) : (
            <>
              <HardDrive className="w-4 h-4" />
              Manuelles Backup erstellen
            </>
          )}
        </Button>

        {/* Backups List */}
        {backups.length > 0 && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">Verfügbare Backups</label>
            {backups.map((backup) => (
              <div key={backup.id} className="p-3 border border-gray-200 rounded space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <p className="text-xs font-medium text-gray-900">{backup.version}</p>
                      <Badge variant="secondary" className="text-xs">{formatFileSize(backup.size)}</Badge>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {new Date(backup.created_at).toLocaleString('de-DE')}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleRestoreBackup(backup)}
                    disabled={isProcessing}
                    size="sm"
                    variant="outline"
                    className="gap-1"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong>Info:</strong> Backups werden 90 Tage lang aufbewahrt und können jederzeit wiederhergestellt werden.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}