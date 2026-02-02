import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, Download, RotateCcw, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

export default function BackupRestore() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = async () => {
    try {
      const user = await base44.auth.me();
      const bkps = await base44.entities.Backup.filter(
        { user_id: user.id },
        '-created_date'
      );
      setBackups(bkps || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    setCreating(true);
    try {
      const user = await base44.auth.me();
      const result = await base44.functions.invoke('createFullBackup', {
        userId: user.id
      });

      await base44.entities.Backup.create({
        user_id: user.id,
        backup_name: `Backup ${new Date().toLocaleString('de-DE')}`,
        file_url: result.data.file_url,
        file_size: result.data.file_size,
        backup_type: 'manual',
        status: 'success',
        items_backed_up: result.data.item_count
      });

      loadBackups();
      toast.success('Backup erstellt!');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    } finally {
      setCreating(false);
    }
  };

  const downloadBackup = (backup) => {
    const a = document.createElement('a');
    a.href = backup.file_url;
    a.download = `mietrecht-backup-${backup.created_date.split('T')[0]}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success('Download gestartet');
  };

  const handleRestore = async (backup) => {
    if (!confirm('Wirklich aus diesem Backup wiederherstellen? Dies kann nicht rückgängig gemacht werden!')) {
      return;
    }

    try {
      await base44.functions.invoke('restoreFromBackup', {
        backupId: backup.id
      });

      await base44.entities.Backup.update(backup.id, {
        restored: true,
        restored_at: new Date().toISOString()
      });

      loadBackups();
      toast.success('Wiederhergestellt!');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  if (loading) return <div>Lädt...</div>;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            <Database className="w-8 h-8" />
            Backup & Wiederherstellung
          </h1>

          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 mb-8">
            <CardContent className="pt-6">
              <p className="text-gray-700 mb-4">
                Erstelle regelmäßig Backups deiner Daten. Du kannst jederzeit ein Backup herunterladen oder wiederherstellen.
              </p>
              <Button
                onClick={handleCreateBackup}
                disabled={creating}
                className="bg-blue-600"
              >
                {creating ? 'Erstelle Backup...' : '+ Neues Backup'}
              </Button>
            </CardContent>
          </Card>

          <h2 className="text-lg font-semibold text-gray-900 mb-4">Deine Backups</h2>

          <div className="space-y-3">
            {backups.map(backup => (
              <Card key={backup.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{backup.backup_name}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          backup.status === 'success'
                            ? 'bg-green-100 text-green-800'
                            : backup.status === 'in_progress'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {backup.status === 'success' && <CheckCircle className="w-3 h-3 inline mr-1" />}
                          {backup.status === 'failed' && <AlertCircle className="w-3 h-3 inline mr-1" />}
                          {backup.status.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600">
                        {backup.items_backed_up} Einträge • {(backup.file_size / 1024 / 1024).toFixed(2)}MB
                      </p>

                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(backup.created_date).toLocaleString('de-DE')}
                        {backup.restored && ` • Wiederhergestellt: ${new Date(backup.restored_at).toLocaleString('de-DE')}`}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadBackup(backup)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      {!backup.restored && (
                        <Button
                          size="sm"
                          onClick={() => handleRestore(backup)}
                          className="bg-orange-600"
                        >
                          <RotateCcw className="w-4 h-4 mr-1" />
                          Wiederherstellen
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {backups.length === 0 && (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Backups vorhanden. Erstelle das erste Backup!</p>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}