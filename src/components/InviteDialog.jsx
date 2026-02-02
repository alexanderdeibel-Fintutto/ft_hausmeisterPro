/**
 * Dialog zum Einladen von Team-Mitgliedern und Kunden
 */

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { inviteTeamMember, inviteCustomer } from '@/components/services/invitations';
import { toast } from 'sonner';

export default function InviteDialog({ open, onOpenChange, orgId, buildings = [] }) {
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
      const result = await inviteTeamMember({
        email: formData.email,
        seatType: formData.seatType || 'team_member',
        buildings: formData.selectedBuildings,
        invitedBy: {
          name: formData.name || 'Admin'
        }
      });

      if (result.success) {
        toast.success('Einladung gesendet!');
        setFormData({ email: '', name: '', seatType: 'team_member', selectedBuildings: [], message: '' });
        onOpenChange(false);
      } else {
        toast.error(result.error || 'Fehler beim Senden der Einladung');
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
      const result = await inviteCustomer({
        email: formData.email,
        viewerName: formData.name,
        buildings: formData.selectedBuildings,
        personalMessage: formData.message
      });

      if (result.success) {
        toast.success('Kunden-Einladung gesendet!');
        setFormData({ email: '', name: '', seatType: 'team_member', selectedBuildings: [], message: '' });
        onOpenChange(false);
      } else {
        toast.error(result.error || 'Fehler beim Senden der Einladung');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Neue Einladung</DialogTitle>
          <DialogDescription>
            Lade Team-Mitglieder oder Kunden ein
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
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
              <Label>Name (optional)</Label>
              <Input
                placeholder="Max Mustermann"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
              <div className="space-y-2 max-h-40 overflow-y-auto border rounded p-2">
                {buildings.length > 0 ? (
                  buildings.map(building => (
                    <label key={building.id} className="flex items-center gap-2">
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
                      />
                      <span className="text-sm">{building.name}</span>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Keine Gebäude verfügbar</p>
                )}
              </div>
            </div>

            <Button 
              onClick={handleInviteTeam} 
              disabled={loading} 
              className="w-full"
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Einladung senden
            </Button>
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
              <Label>Zugriff auf Gebäude *</Label>
              <div className="space-y-2 max-h-40 overflow-y-auto border rounded p-2">
                {buildings.length > 0 ? (
                  buildings.map(building => (
                    <label key={building.id} className="flex items-center gap-2">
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
                      />
                      <span className="text-sm">{building.name}</span>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Keine Gebäude verfügbar</p>
                )}
              </div>
            </div>

            <div>
              <Label>Nachricht (optional)</Label>
              <Textarea
                placeholder="Persönliche Nachricht zur Einladung..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="h-20"
              />
            </div>

            <Button 
              onClick={handleInviteCustomer} 
              disabled={loading} 
              className="w-full"
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Kunden-Einladung senden
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}