import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, Download, Edit, Lock } from 'lucide-react';
import { toast } from 'sonner';

const ACCESS_ICONS = {
  view: Eye,
  download: Download,
  edit: Edit
};

export default function SharePermissions({ share, onPermissionChanged }) {
  const [newAccessLevel, setNewAccessLevel] = useState(share?.access_level || 'view');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdatePermissions = async () => {
    if (newAccessLevel === share.access_level) {
      toast.info('Keine Änderungen');
      return;
    }

    setIsUpdating(true);
    try {
      await base44.asServiceRole.entities.DocumentShare.update(share.id, {
        access_level: newAccessLevel
      });

      // Log the permission change
      await base44.asServiceRole.entities.AuditLog.create({
        user_email: share.shared_by,
        action: 'update',
        entity_type: 'DocumentShare',
        entity_id: share.id,
        source_app: share.source_app,
        old_values: { access_level: share.access_level },
        new_values: { access_level: newAccessLevel }
      });

      toast.success('Berechtigung aktualisiert');
      onPermissionChanged?.();
    } catch (error) {
      console.error('Update permission error:', error);
      toast.error('Fehler beim Aktualisieren der Berechtigung');
    } finally {
      setIsUpdating(false);
    }
  };

  const AccessIcon = ACCESS_ICONS[newAccessLevel] || Eye;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Berechtigungen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-xs text-gray-600 mb-2">Aktuell: <Badge variant="outline" className="text-xs">{share.access_level}</Badge></p>
          
          <Select value={newAccessLevel} onValueChange={setNewAccessLevel}>
            <SelectTrigger className="text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="view">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Nur Ansicht
                </div>
              </SelectItem>
              <SelectItem value="download">
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </div>
              </SelectItem>
              <SelectItem value="edit">
                <div className="flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Bearbeitung
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong><AccessIcon className="w-3 h-3 inline mr-1" />
            {newAccessLevel === 'view' && 'Nur ansehen, keine Downloads oder Änderungen'}
            {newAccessLevel === 'download' && 'Ansehen und herunterladen, keine Änderungen'}
            {newAccessLevel === 'edit' && 'Vollständiger Zugriff zum Ansehen, Herunterladen und Bearbeiten'}
            </strong>
          </p>
        </div>

        <Button
          onClick={handleUpdatePermissions}
          disabled={isUpdating || newAccessLevel === share.access_level}
          className="w-full"
        >
          {isUpdating ? 'Aktualisiert...' : 'Speichern'}
        </Button>
      </CardContent>
    </Card>
  );
}