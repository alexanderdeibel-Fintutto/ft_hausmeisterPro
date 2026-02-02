import React from 'react';
import { Shield, Lock, Zap, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import FeatureGate from '@/components/hausmeister/FeatureGate';

export default function Billing() {
  return (
    <FeatureGate requiredTier="starter" featureName="Abrechnung & Seats">
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Abrechnung & Seats
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Seat-basiertes Modell: Bezahle nur für aktive Nutzer in deiner Organisation
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              Aktueller Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Aktive Seats</span>
                <span className="font-semibold">Wird implementiert</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Abrechnungsmodell</span>
                <span className="font-semibold">Seat-basiert</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="border-t border-gray-200 pt-12">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <Shield className="w-10 h-10 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">Sicher & Verschlüsselt</h4>
              <p className="text-gray-600 text-sm">Höchste Sicherheitsstandards</p>
            </div>
            <div className="text-center">
              <Lock className="w-10 h-10 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">Deine Daten</h4>
              <p className="text-gray-600 text-sm">100% deine Daten</p>
            </div>
            <div className="text-center">
              <Zap className="w-10 h-10 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">Flexible Seats</h4>
              <p className="text-gray-600 text-sm">Jederzeit anpassbar</p>
            </div>
          </div>
        </div>

        </div>
        </div>
        </FeatureGate>
        );
        }