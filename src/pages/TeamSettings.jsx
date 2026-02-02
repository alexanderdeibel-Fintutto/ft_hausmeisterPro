/**
 * Team Settings - Team-Einstellungen
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../components/hooks/useAccess';
import FeatureGate from '../components/hausmeister/FeatureGate';
import {
  Settings, Mail, Clock, Users, AlertCircle, Loader2, Save
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function TeamSettings() {
  const { org, canManageTeam } = useAccess();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState({
    invitationValidityDays: 7,
    defaultSeatType: 'team_member',
    requireApproval: false,
    notifyOnAccept: true,
    defaultMessage: ''
  });
  const [isSaved, setIsSaved] = useState(true);

  if (!canManageTeam) {
    return (
      <div className="p-6">
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="h-6 w-6 text-amber-600 flex-shrink-0" />
              <p className="text-amber-900">
                Nur Administratoren können Team-Einstellungen verwalten.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      // Speichere in einer Settings-Entity oder als Org-Metadaten
      return base44.asServiceRole.entities.Organization.update(org.id, {
        metadata: {
          ...org.metadata,
          teamSettings: data
        }
      });
    },
    onSuccess: () => {
      toast.success('Einstellungen gespeichert');
      setIsSaved(true);
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleSave = () => {
    saveMutation.mutate(settings);
  };

  return (
    <FeatureGate requiredTier="starter" featureName="Team-Einstellungen">
      <div className="space-y-6 p-6 max-w-2xl mx-auto">
        <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Settings className="h-8 w-8" />
          Team-Einstellungen
        </h1>
        <p className="text-gray-600 mt-1">
          Konfiguriere Verhaltensweisen für Einladungen und Team-Management
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Einladungs-Gültigkeit
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-900">
              Gültigkeitsdauer (Tage) *
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Wie lange Einladungen gültig bleiben
            </p>
            <Input
              type="number"
              min="1"
              max="365"
              value={settings.invitationValidityDays}
              onChange={(e) =>
                handleChange('invitationValidityDays', parseInt(e.target.value))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Standardeinstellungen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-900">
              Standard Seat-Typ
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Welcher Typ wird standardmäßig zugewiesen
            </p>
            <Select
              value={settings.defaultSeatType}
              onValueChange={(value) =>
                handleChange('defaultSeatType', value)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="team_member">Team-Mitglied</SelectItem>
                <SelectItem value="hausmeister">Hausmeister</SelectItem>
                <SelectItem value="customer_viewer">Auftraggeber</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Einladungs-Template
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-900">
              Standardnachricht
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Diese Nachricht wird standardmäßig bei Einladungen hinzugefügt
            </p>
            <Textarea
              placeholder="z.B. Willkommen im Team!"
              value={settings.defaultMessage}
              onChange={(e) =>
                handleChange('defaultMessage', e.target.value)
              }
              className="h-24"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Benachrichtigungen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifyOnAccept}
                onChange={(e) =>
                  handleChange('notifyOnAccept', e.target.checked)
                }
                className="w-4 h-4 rounded"
              />
              <span className="text-sm font-medium text-gray-900">
                Bei Annahme von Einladungen benachrichtigen
              </span>
            </label>
            <p className="text-xs text-gray-500 ml-7">
              Erhalte eine Benachrichtigung, wenn jemand eine Einladung annimmt
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex gap-2">
        <Button
          onClick={handleSave}
          disabled={isSaved || saveMutation.isPending}
          className="gap-2"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Wird gespeichert...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Einstellungen speichern
            </>
          )}
        </Button>
        {isSaved && (
          <p className="text-sm text-green-600 flex items-center gap-1 mt-2">
            ✓ Einstellungen gespeichert
          </p>
        )}
        </div>
        </div>
        </FeatureGate>
        );
        }