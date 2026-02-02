import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Wifi } from 'lucide-react';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import ZaehlerOCR from '../components/hausmeister/ZaehlerOCR';
import { KIFloatingButton } from '../components/integrations/ki';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import useOfflineStorage from '../components/hooks/useOfflineStorage';

export default function CaptureMeter() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectedOrg } = useOrg();
  const { isOnline } = useOfflineStorage();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSuccess = (result) => {
    setShowSuccess(true);
    setTimeout(() => {
      navigate('/hausmeisterdashboard');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <HausmeisterHeader />
      
      <div className="max-w-2xl mx-auto p-4 pb-24">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={() => navigate('/capture')}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-300" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-100">Zählerstand ablesen</h1>
            <p className="text-gray-400">KI erkennt den Stand automatisch</p>
          </div>
          {!isOnline && <Wifi className="w-5 h-5 text-amber-400 line-through" />}
        </div>

        <FeatureGate requiredTier="starter" featureName="Zählerstand-Erfassung mit KI">
          {/* Info Box */}
          <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <Camera className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-300">
                <p className="font-medium mb-2">Tipps für beste Ergebnisse:</p>
                <ul className="space-y-1 text-blue-400">
                  <li>• Fotografiere frontal und achte auf gute Beleuchtung</li>
                  <li>• Halte die Kamera ruhig und fokussiere auf die Zahlen</li>
                  <li>• Vermeide Reflexionen auf dem Display</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Success Message */}
          {showSuccess && (
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 mb-6">
              <p className="text-green-300 text-center">
                ✅ Zählerstand erfolgreich gespeichert!
              </p>
            </div>
          )}

          {/* OCR Component */}
          <ZaehlerOCR
            buildingId={selectedOrg?.id}
            appSource="hausmeisterpro"
            onSuccess={handleSuccess}
          />
        </FeatureGate>
      </div>

      <KIFloatingButton 
        context={{
          page: 'capture_meter',
          org_id: selectedOrg?.id,
          help_text: 'Ich kann dir bei der Zählerablesung helfen'
        }}
      />

      <BottomNav />
    </div>
  );
}