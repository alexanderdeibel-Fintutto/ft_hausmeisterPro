import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const ROLES = {
  admin: { label: 'Administrator', color: 'bg-red-100 text-red-800', perms: ['view', 'download', 'edit', 'share', 'delete'] },
  editor: { label: 'Editor', color: 'bg-blue-100 text-blue-800', perms: ['view', 'download', 'edit', 'share'] },
  viewer: { label: 'Betrachter', color: 'bg-green-100 text-green-800', perms: ['view'] },
  downloader: { label: 'Download', color: 'bg-yellow-100 text-yellow-800', perms: ['view', 'download'] }
};

export default function RoleBasedAccess({ documentId }) {
  const [roleAssignments, setRoleAssignments] = useState([]);
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('viewer');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadRoleAssignments();
  }, [documentId]);

  const loadRoleAssignments = async () => {
    try {
      const assignments = await base44.asServiceRole.entities.DocumentShare.filter({
        document_id: documentId
      });
      setRoleAssignments(assignments || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = async () => {
    if (!newEmail) {
      toast.error('Email erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      const rolePerms = ROLES[newRole]?.perms || [];
      
      await base44.asServiceRole.entities.DocumentShare.create({
        document_id: documentId,
        source_app: 'core',
        source_org_id: (await base44.auth.me()).org_id,
        shared_with_email: newEmail,
        access_level: newRole,
        shared_by: (await base44.auth.me()).email,
        shared_by_name: (await base44.auth.me()).full_name,
        status: 'active',
        permissions: rolePerms.reduce((acc, perm) => ({ ...acc, [perm]: true }), {})
      });

      toast.success(`Rolle "${ROLES[newRole].label}" für ${newEmail} zugewiesen`);
      setNewEmail('');
      setNewRole('viewer');
      loadRoleAssignments();
    } catch (error) {
      console.error('Assign error:', error);
      toast.error('Fehler beim Zuweisen der Rolle');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveRole = async (shareId) => {
    if (!confirm('Wirklich entfernen?')) return;

    try {
      await base44.asServiceRole.entities.DocumentShare.delete(shareId);
      toast.success('Rolle entfernt');
      loadRoleAssignments();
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
          <Users className="w-4 h-4" />
          Rollenbasierter Zugriff
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Assign New Role */}
        <div className="space-y-3 p-3 bg-gray-50 rounded">
          <div className="text-sm font-medium text-gray-700">Neue Rolle zuweisen</div>
          <div className="grid grid-cols-1 gap-2">
            <input
              type="email"
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Select value={newRole} onValueChange={setNewRole}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ROLES).map(([key, role]) => (
                  <SelectItem key={key} value={key}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={handleAssignRole}
            disabled={isSaving || !newEmail}
            className="w-full gap-2"
            size="sm"
          >
            <Plus className="w-4 h-4" />
            Zuweisen
          </Button>
        </div>

        {/* Current Assignments */}
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-700">Aktive Rollen</div>
          {roleAssignments.length === 0 ? (
            <p className="text-xs text-gray-500">Keine Rollen zugewiesen</p>
          ) : (
            <div className="space-y-2">
              {roleAssignments.map(assignment => {
                const role = ROLES[assignment.access_level];
                return (
                  <div key={assignment.id} className="flex items-center justify-between p-2 border border-gray-200 rounded">
                    <div className="min-w-0">
                      <p className="text-sm text-gray-900 truncate">{assignment.shared_with_email}</p>
                      <Badge className={`text-xs ${role?.color || 'bg-gray-100'}`}>
                        {role?.label || assignment.access_level}
                      </Badge>
                    </div>
                    <Button
                      onClick={() => handleRemoveRole(assignment.id)}
                      size="sm"
                      variant="ghost"
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}