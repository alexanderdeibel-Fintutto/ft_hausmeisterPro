import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Cloud, Download, Upload, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function CloudBackup() {
  const [backups, setBackups] = useState([]);
  const [backing, setBacking] = useState(false);
  const [autoBackup, setAutoBackup] = useState(() => {
    return localStorage.getItem('autoBackup') === 'true';
  });

  useEffect(() => {
    loadBackups();
    
    if (autoBackup) {
      // Auto backup every 24 hours
      const lastBackup = localStorage.getItem('lastBackup');
      const now = Date.now();
      
      if (!lastBackup || now - parseInt(lastBackup) > 24 * 60 * 60 * 1000) {
        createBackup();
      }
    }
  }, [autoBackup]);

  const loadBackups = async () => {
    try {
      const backupsList = await base44.entities.Backup.list('-created_date', 10);
      setBackups(backupsList);
    } catch (error) {
      console.error('Failed to load backups:', error);
    }
  };

  const createBackup = async () => {
    setBacking(true);
    try {
      // Collect all data
      const [tasks, timeEntries, meterReadings, members] = await Promise.all([
        base44.entities.Task.list(),
        base44.entities.TimeEntry.list(),
        base44.entities.MeterReading.list(),
        base44.entities.OrgMember.list()
      ]);

      const backupData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        data: {
          tasks,
          timeEntries,
          meterReadings,
          members
        }
      };

      // Save backup
      await base44.entities.Backup.create({
        backup_type: 'full',
        data: backupData,
        status: 'completed',
        file_size: JSON.stringify(backupData).length
      });

      localStorage.setItem('lastBackup', Date.now().toString());
      toast.success('✅ Backup erfolgreich erstellt');
      loadBackups();
    } catch (error) {
      console.error('Backup failed:', error);
      toast.error('Backup fehlgeschlagen');
    } finally {
      setBacking(false);
    }
  };

  const downloadBackup = (backup) => {
    const dataStr = JSON.stringify(backup.data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hausmeisterpro_backup_${new Date(backup.created_date).toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('✅ Backup heruntergeladen');
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Cloud className="w-6 h-6 text-indigo-600" />
                ☁️ Cloud Backup
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Sichere deine Daten automatisch
              </p>
            </div>
            <Button
              onClick={createBackup}
              disabled={backing}
              className="bg-indigo-600"
            >
              {backing ? (
                <>
                  <Upload className="w-4 h-4 mr-2 animate-spin" />
                  Erstelle...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Backup erstellen
                </>
              )}
            </Button>
          </div>

          {/* Auto Backup Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-6">
            <div>
              <p className="font-medium">🔄 Automatisches Backup</p>
              <p className="text-sm text-gray-600">Täglich um 3:00 Uhr</p>
            </div>
            <button
              onClick={() => {
                const newState = !autoBackup;
                setAutoBackup(newState);
                localStorage.setItem('autoBackup', newState.toString());
                toast.success(newState ? 'Auto-Backup aktiviert' : 'Auto-Backup deaktiviert');
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                autoBackup ? 'bg-indigo-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  autoBackup ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Backup List */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-gray-700">Verfügbare Backups</h4>
            {backups.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">
                Noch keine Backups vorhanden
              </p>
            ) : (
              backups.map(backup => (
                <div key={backup.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-sm">
                        {new Date(backup.created_date).toLocaleString('de-DE')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {Math.round(backup.file_size / 1024)} KB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadBackup(backup)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}