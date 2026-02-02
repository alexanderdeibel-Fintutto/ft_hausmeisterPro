import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, Plus, Trash2, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentPermissionsAdvanced({ document }) {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPermission, setNewPermission] = useState({
    email: '',
    role: 'viewer',
    restrictions: {
      canDownload: true,
      canShare: false,
      canEdit: false,
      canComment: true,
      expiresAt: null,
      allowOfflineAccess: false
    }
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadPermissions();
  }, [document?.id]);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      // Load granular permissions
      const shares = await base44.asServiceRole.entities.DocumentShare.filter(
        { document_id: document?.id },
        '-created_date',
        50
      );
      setPermissions(shares || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPermission = async () => {
    if (!newPermission.email.trim()) {
      toast.error('Email erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.DocumentShare.create({
        document_id: document?.id,
        shared_with_email: newPermission.email,
        access_level: newPermission.role,
        shared_by: (await base44.auth.me()).email,
        restrictions: newPermission.restrictions,
        status: 'active'
      });

      toast.success('Berechtigung hinzugefügt');
      setNewPermission({
        email: '',
        role: 'viewer',
        restrictions: {
          canDownload: true,
          canShare: false,
          canEdit: false,
          canComment: true,
          expiresAt: null,
          allowOfflineAccess: false
        }
      });
      loadPermissions();
    } catch (error) {
      console.error('Add error:', error);
      toast.error('Fehler beim Hinzufügen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemovePermission = async (permissionId) => {
    if (!confirm('Berechtigung wirklich entfernen?')) return;

    try {
      await base44.asServiceRole.entities.DocumentShare.delete(permissionId);
      toast.success('Berechtigung entfernt');
      loadPermissions();
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Erweiterte Berechtigungen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Permission Form */}
        <div className="space-y-2 p-3 bg-gray-50 rounded border-2 border-gray-200">
          <Input
            type="email"
            placeholder="Email"
            value={newPermission.email}
            onChange={(e) => setNewPermission({ ...newPermission, email: e.target.value })}
            className="text-sm"
          />

          <Select value={newPermission.role} onValueChange={(v) => setNewPermission({ ...newPermission, role: v })}>
            <SelectTrigger className="text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="viewer">Betrachter</SelectItem>
              <SelectItem value="comment">Kommentator</SelectItem>
              <SelectItem value="edit">Bearbeiter</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>

          {/* Restrictions */}
          <div className="space-y-2 pt-2 border-t">
            <p className="text-xs font-medium text-gray-700">Einschränkungen</p>
            
            {[
              { key: 'canDownload', label: 'Download erlauben' },
              { key: 'canShare', label: 'Weitergabe erlauben' },
              { key: 'canEdit', label: 'Bearbeitung erlauben' },
              { key: 'canComment', label: 'Kommentare erlauben' },
              { key: 'allowOfflineAccess', label: 'Offline-Zugriff' }
            ].map(restriction => (
              <label key={restriction.key} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={newPermission.restrictions[restriction.key]}
                  onChange={(checked) =>
                    setNewPermission({
                      ...newPermission,
                      restrictions: {
                        ...newPermission.restrictions,
                        [restriction.key]: checked
                      }
                    })
                  }
                />
                <span className="text-xs text-gray-700">{restriction.label}</span>
              </label>
            ))}
          </div>

          <Button
            onClick={handleAddPermission}
            disabled={isSaving || !newPermission.email.trim()}
            className="w-full gap-2"
          >
            <Plus className="w-4 h-4" />
            Berechtigung hinzufügen
          </Button>
        </div>

        {/* Permissions List */}
        {permissions.length > 0 ? (
          <div className="space-y-2">
            {permissions.map(perm => (
              <div key={perm.id} className="p-3 border border-gray-200 rounded space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900">{perm.shared_with_email}</p>
                    <Badge variant="outline" className="text-xs mt-1">
                      {perm.access_level}
                    </Badge>
                  </div>
                  <Button
                    onClick={() => handleRemovePermission(perm.id)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>

                {perm.restrictions && (
                  <div className="text-xs text-gray-600 space-y-1">
                    {perm.restrictions.canDownload && <span>✓ Download</span>}
                    {perm.restrictions.canShare && <span>✓ Freigabe</span>}
                    {perm.restrictions.canEdit && <span>✓ Bearbeitung</span>}
                    {perm.restrictions.allowOfflineAccess && <span>✓ Offline</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Berechtigungen</p>
        )}
      </CardContent>
    </Card>
  );
}