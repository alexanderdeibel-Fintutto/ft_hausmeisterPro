/**
 * Role Permissions Guide - Berechtigungen nach Seat-Typ
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Shield, Users, Eye, CheckCircle, XCircle, Zap
} from 'lucide-react';

const permissions = {
  admin: {
    label: 'Administrator',
    icon: Shield,
    color: 'red',
    permissions: [
      { feature: 'Team verwalten', included: true },
      { feature: 'Seats vergeben', included: true },
      { feature: 'Invitations senden', included: true },
      { feature: 'Rechnungen erstellen', included: true },
      { feature: 'Projekte verwalten', included: true },
      { feature: 'Reports ansehen', included: true },
      { feature: 'Einstellungen ändern', included: true },
      { feature: 'Automationen konfigurieren', included: true }
    ]
  },
  owner: {
    label: 'Besitzer',
    icon: Shield,
    color: 'purple',
    permissions: [
      { feature: 'Team verwalten', included: true },
      { feature: 'Seats vergeben', included: true },
      { feature: 'Invitations senden', included: true },
      { feature: 'Rechnungen erstellen', included: true },
      { feature: 'Projekte verwalten', included: true },
      { feature: 'Reports ansehen', included: true },
      { feature: 'Einstellungen ändern', included: true },
      { feature: 'Abonnement verwalten', included: true }
    ]
  },
  hausmeister: {
    label: 'Hausmeister',
    icon: Zap,
    color: 'orange',
    permissions: [
      { feature: 'Aufgaben durchführen', included: true },
      { feature: 'Zeiten erfassen', included: true },
      { feature: 'Fotos hochladen', included: true },
      { feature: 'Zählerstände erfassen', included: true },
      { feature: 'Rechnungen ansehen', included: true },
      { feature: 'Team verwalten', included: false },
      { feature: 'Einstellungen ändern', included: false },
      { feature: 'Reports exportieren', included: false }
    ]
  },
  team_member: {
    label: 'Team-Mitglied',
    icon: Users,
    color: 'blue',
    permissions: [
      { feature: 'Aufgaben durchführen', included: true },
      { feature: 'Zeiten erfassen', included: true },
      { feature: 'Fotos hochladen', included: true },
      { feature: 'Rechnungen ansehen', included: true },
      { feature: 'Zählerstände erfassen', included: true },
      { feature: 'Team verwalten', included: false },
      { feature: 'Einstellungen ändern', included: false },
      { feature: 'Reports exportieren', included: false }
    ]
  },
  customer_viewer: {
    label: 'Auftraggeber',
    icon: Eye,
    color: 'green',
    permissions: [
      { feature: 'Aufgaben ansehen', included: true },
      { feature: 'Zeiten ansehen', included: true },
      { feature: 'Fotos ansehen', included: true },
      { feature: 'Zählerstände ansehen', included: true },
      { feature: 'Rechnungen ansehen', included: true },
      { feature: 'Bearbeitung möglich', included: false },
      { feature: 'Daten löschen', included: false },
      { feature: 'Team-Zugriff', included: false }
    ]
  }
};

export default function RolePermissionsGuide() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4">
        {Object.entries(permissions).map(([key, role]) => {
          const Icon = role.icon;
          const colorClass = {
            red: 'border-red-200 bg-red-50',
            purple: 'border-purple-200 bg-purple-50',
            orange: 'border-orange-200 bg-orange-50',
            blue: 'border-blue-200 bg-blue-50',
            green: 'border-green-200 bg-green-50'
          }[role.color];

          const iconColorClass = {
            red: 'text-red-600',
            purple: 'text-purple-600',
            orange: 'text-orange-600',
            blue: 'text-blue-600',
            green: 'text-green-600'
          }[role.color];

          return (
            <Card key={key} className={`border ${colorClass}`}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Icon className={`h-5 w-5 ${iconColorClass}`} />
                  {role.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-3">
                  {role.permissions.map((perm, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      {perm.included ? (
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-gray-300 flex-shrink-0" />
                      )}
                      <span
                        className={`text-sm ${
                          perm.included
                            ? 'text-gray-900 font-medium'
                            : 'text-gray-400'
                        }`}
                      >
                        {perm.feature}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}