import React from 'react';
import { useSubscription } from './hooks';
import UpgradeModal from './UpgradeModal';

export default function FeatureGate({ 
  feature, 
  children, 
  fallback = null,
  showUpgradeModal = true 
}) {
  const { hasFeature } = useSubscription();
  const [showModal, setShowModal] = React.useState(false);

  const hasAccess = hasFeature(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  if (showUpgradeModal) {
    return (
      <>
        <div onClick={() => setShowModal(true)}>
          {fallback || (
            <div className="text-center p-4 border border-dashed rounded-lg bg-gray-50">
              <p className="text-sm text-gray-600">
                Diese Funktion ist in deinem aktuellen Plan nicht verfügbar.
              </p>
              <button className="text-orange-600 hover:text-orange-700 text-sm font-medium mt-2">
                Jetzt upgraden
              </button>
            </div>
          )}
        </div>
        <UpgradeModal 
          isOpen={showModal} 
          onClose={() => setShowModal(false)}
          reason={`Um ${feature} zu nutzen`}
        />
      </>
    );
  }

  return fallback;
}