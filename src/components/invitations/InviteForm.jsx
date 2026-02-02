import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function InviteForm({ orgId, buildings = [], onClose, onSuccess }) {
  const [tab, setTab] = useState('team');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    seatType: 'team_member',
    selectedBuildings: [],
    message: ''
  });

  async function handleInviteTeam() {
    if (!formData.email) {
      toast.error('E-Mail erforderlich');
      return;
    }

    setLoading(true);
    try {
      const response = await base44.functions.invoke('inviteTeamMember', {
        email: formData.email,
        seatType: formData.seatType,
        buildings: formData.selectedBuildings,
        invitedBy: { name: formData.name }
      });

      if (response.data?.success) {
        toast.success('Einladung gesendet!');
        if (onSuccess) onSuccess();
      } else {
        toast.error(response.data?.error || 'Fehler beim Senden');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleInviteCustomer() {
    if (!formData.email) {
      toast.error('E-Mail erforderlich');
      return;
    }

    setLoading(true);
    try {
      const response = await base44.functions.invoke('inviteCustomer', {
        email: formData.email,
        viewerName: formData.name,
        buildings: formData.selectedBuildings,
        personalMessage: formData.message
      });

      if (response.data?.success) {
        toast.success('Kunden-Einladung gesendet!');
        if (onSuccess) onSuccess();
      } else {
        toast.error(response.data?.error || 'Fehler beim Senden');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Neue Einladung</CardTitle>
        <CardDescription>Team-Mitglied oder Kunde einladen</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="team">Team-Mitglied</TabsTrigger>
            <TabsTrigger value="customer">Kunde</TabsTrigger>
          </TabsList>

          <TabsContent value="team" className="space-y-4">
            <div>
              <Label>E-Mail *</Label>
              <Input
                type="email"
                placeholder="team@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <Label>Rolle</Label>
              <Select value={formData.seatType} onValueChange={(value) => setFormData({ ...formData, seatType: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="team_member">Team-Mitglied</SelectItem>
                  <SelectItem value="partner">Partner</SelectItem>
                  <SelectItem value="hausmeister">Hausmeister</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Gebäude (optional)</Label>
              <div className="border rounded p-3 max-h-40 overflow-y-auto space-y-2">
                {buildings.map(building => (
                  <label key={building.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.selectedBuildings.includes(building.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({
                            ...formData,
                            selectedBuildings: [...formData.selectedBuildings, building.id]
                          });
                        } else {
                          setFormData({
                            ...formData,
                            selectedBuildings: formData.selectedBuildings.filter(id => id !== building.id)
                          });
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{building.name || building.address}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={onClose} variant="outline" className="flex-1">
                Abbrechen
              </Button>
              <Button onClick={handleInviteTeam} disabled={loading} className="flex-1">
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Einladung senden
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="customer" className="space-y-4">
            <div>
              <Label>E-Mail *</Label>
              <Input
                type="email"
                placeholder="kunde@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <Label>Name des Betrachters</Label>
              <Input
                placeholder="z.B. Hausverwaltung XY"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <Label>Gebäude *</Label>
              <div className="border rounded p-3 max-h-40 overflow-y-auto space-y-2">
                {buildings.map(building => (
                  <label key={building.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.selectedBuildings.includes(building.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({
                            ...formData,
                            selectedBuildings: [...formData.selectedBuildings, building.id]
                          });
                        } else {
                          setFormData({
                            ...formData,
                            selectedBuildings: formData.selectedBuildings.filter(id => id !== building.id)
                          });
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{building.name || building.address}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label>Nachricht (optional)</Label>
              <Textarea
                placeholder="Persönliche Nachricht..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="h-20"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={onClose} variant="outline" className="flex-1">
                Abbrechen
              </Button>
              <Button onClick={handleInviteCustomer} disabled={loading} className="flex-1">
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Einladung senden
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}