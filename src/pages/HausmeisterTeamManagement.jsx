import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, UserPlus, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function HausmeisterTeamManagement() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ email: '', role: 'staff' });

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const memberList = await base44.entities.OrgMember.list();
      setMembers(memberList || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!formData.email) {
      toast.error('E-Mail erforderlich');
      return;
    }

    try {
      await base44.entities.OrgMember.create({
        org_id: '',
        user_id: formData.email,
        role: formData.role,
        status: 'pending_invite',
        joined_at: new Date().toISOString()
      });

      setFormData({ email: '', role: 'staff' });
      setShowForm(false);
      loadMembers();
      toast.success('Einladung versendet');
    } catch (err) {
      toast.error('Fehler beim Hinzufügen');
    }
  };

  const removeMember = async (memberId) => {
    if (!confirm('Wirklich entfernen?')) return;
    try {
      await base44.entities.OrgMember.delete(memberId);
      loadMembers();
      toast.success('Mitglied entfernt');
    } catch (err) {
      toast.error('Fehler beim Entfernen');
    }
  };

  if (loading) return <div className="p-8">Lädt...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Team-Verwaltung</h1>
          <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
            <UserPlus className="w-4 h-4 mr-2" />
            Mitglied hinzufügen
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8">
            <CardContent className="pt-6 space-y-4">
              <Input
                type="email"
                placeholder="E-Mail-Adresse"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />

              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="staff">Mitarbeiter</option>
                <option value="manager">Manager</option>
                <option value="admin">Administrator</option>
              </select>

              <div className="flex gap-2">
                <Button onClick={handleAddMember} className="flex-1">Einladung senden</Button>
                <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                  Abbrechen
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Team Members */}
        <div className="space-y-3">
          {members.map(member => (
            <Card key={member.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="font-semibold text-indigo-600">{(member.user_id || 'M')[0].toUpperCase()}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{member.user_id}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        {member.role}
                      </p>
                      <p className="text-xs text-gray-500">
                        {member.status === 'active' ? '✓ Aktiv' : '⏱️ Einladung ausstehend'}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeMember(member.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {members.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Keine Mitglieder im Team</p>
          </div>
        )}
      </div>
    </div>
  );
}