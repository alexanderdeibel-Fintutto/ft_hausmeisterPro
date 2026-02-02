/**
 * Roles Page - Rollen und Berechtigungen
 */

import { Shield } from 'lucide-react';
import RolePermissionsGuide from '../components/team/RolePermissionsGuide';
import FeatureGate from '../components/hausmeister/FeatureGate';

export default function RolesPage() {
  return (
    <FeatureGate requiredTier="free" featureName="Rollen & Berechtigungen">
      <div className="space-y-6 p-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="h-8 w-8" />
          Rollen & Berechtigungen
        </h1>
        <p className="text-gray-600 mt-1">
          Übersicht über verfügbare Rollen und deren Berechtigungen
        </p>
      </div>

      <RolePermissionsGuide />

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">Rollen-Typen</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>
            <strong>Admin:</strong> Vollständiger Zugriff auf alle Features und Verwaltung
          </li>
          <li>
            <strong>Owner:</strong> Besitzer des Accounts mit Abonnement-Verwaltung
          </li>
          <li>
            <strong>Hausmeister:</strong> Kann Aufgaben durchführen und Zeiten erfassen
          </li>
          <li>
            <strong>Team-Mitglied:</strong> Eingeschränkter Zugriff auf Aufgaben und Zeiten
          </li>
          <li>
            <strong>Auftraggeber:</strong> Nur Lesezugriff zur Ansicht von Fortschritt und Dokumentation
          </li>
        </ul>
      </div>
      </div>
    </FeatureGate>
  );
}