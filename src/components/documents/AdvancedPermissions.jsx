import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, Plus, Trash2, Eye, Download, Edit, Copy, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function AdvancedPermissions({ documentId, share }) {
  const [permissions, setPermissions] = useState({
    view: false,
    download: false,
    edit: false,
    share: false,
    delete: false,
    expireShare: false,
    changePermissions: false
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (share?.access_level) {
      setPermissions(getPermissionsFromLevel(share.access_level));
    }
  }, [share]);

  const getPermissionsFromLevel = (level) => {
    const basePerms = { view: false, download: false, edit: false, share: false, delete: false, expireShare: false, changePermissions: false };
    
    if (level === 'view') return { ...basePerms, view: true };
    if (level === 'download') return { ...basePerms, view: true, download: true };
    if (level === 'edit') return { ...basePerms, view: true, download: true, edit: true, share: true, expireShare: true, changePermissions: false };
    
    return basePerms;
  };

  const handlePermissionChange = (key) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSavePermissions = async () => {
    if (!share) return;

    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.DocumentShare.update(share.id, {
        permissions: permissions
      });

      // Log the change
      await base44.asServiceRole.entities.AuditLog.create({
        user_email: share.shared_by,
        action: 'update',
        entity_type: 'DocumentShare',
        entity_id: share.id,
        source_app: share.source_app,
        old_values: { access_level: share.access_level },
        new_values: { permissions: permissions }
      });

      toast.success('Berechtigungen aktualisiert');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const PERMISSION_ICONS = {
    view: Eye,
    download: Download,
    edit: Edit,
    share: Copy,
    delete: Trash2,
    expireShare: Lock,
    changePermissions: Shield
  };

  const PERMISSION_LABELS = {
    view: 'Ansicht',
    download: 'Download',
    edit: 'Bearbeitung',
    share: 'Weitergabe',
    delete: 'Löschen',
    expireShare: 'Freigabe beenden',
    changePermissions: 'Berechtigungen ändern'
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Granulare Berechtigungen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-2">
          {Object.entries(PERMISSION_LABELS).map(([key, label]) => {
            const Icon = PERMISSION_ICONS[key];
            return (
              <label key={key} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                <Checkbox
                  checked={permissions[key]}
                  onChange={() => handlePermissionChange(key)}
                  className="w-4 h-4"
                />
                <Icon className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            );
          })}
        </div>

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong>Hinweis:</strong> Granulare Berechtigungen ermöglichen präzisere Kontrolle über Dokumentzugriffe.
          </p>
        </div>

        <Button
          onClick={handleSavePermissions}
          disabled={isSaving}
          className="w-full"
        >
          {isSaving ? 'Speichert...' : 'Speichern'}
        </Button>
      </CardContent>
    </Card>
  );
}