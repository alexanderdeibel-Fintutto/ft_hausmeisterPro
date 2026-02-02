import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import CrossSellModal from './CrossSellModal';
import CrossSellBanner from './CrossSellBanner';

const CrossSellContext = createContext(null);

export function CrossSellProvider({ children, appSource = 'hausmeisterpro' }) {
  const [recommendation, setRecommendation] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  const triggerCrossSell = useCallback(async (eventType, eventData = {}) => {
    try {
      const response = await base44.functions.invoke('getCrossSellRecommendation', {
        event_type: eventType,
        event_data: eventData,
        current_page: window.location.pathname,
        app_source: appSource
      });

      if (response.data?.show_recommendation) {
        setRecommendation(response.data);
        
        if (response.data.timing?.show_immediately) {
          setIsVisible(true);
        }
      }
    } catch (error) {
      console.error('CrossSell Error:', error);
    }
  }, [appSource]);

  const handleClick = useCallback(async () => {
    if (recommendation?.event_id) {
      try {
        await base44.entities.CrossSellEvent.update(recommendation.event_id, {
          clicked: true,
          clicked_at: new Date().toISOString()
        });
      } catch (e) {
        console.error('Track click error:', e);
      }
    }
    window.location.href = recommendation?.messaging?.cta_url;
  }, [recommendation]);

  const handleDismiss = useCallback(async () => {
    if (recommendation?.event_id) {
      try {
        await base44.entities.CrossSellEvent.update(recommendation.event_id, {
          dismissed: true,
          dismissed_at: new Date().toISOString()
        });
      } catch (e) {
        console.error('Track dismiss error:', e);
      }
    }
    setIsVisible(false);
    setRecommendation(null);
  }, [recommendation]);

  useEffect(() => {
    const handleLimitReached = (e) => triggerCrossSell('limit_reached', e.detail);
    const handleFeatureBlocked = (e) => triggerCrossSell('feature_blocked', e.detail);
    const handleSuccess = (e) => triggerCrossSell('success', e.detail);

    window.addEventListener('fintutto:limit_reached', handleLimitReached);
    window.addEventListener('fintutto:feature_blocked', handleFeatureBlocked);
    window.addEventListener('fintutto:success', handleSuccess);

    return () => {
      window.removeEventListener('fintutto:limit_reached', handleLimitReached);
      window.removeEventListener('fintutto:feature_blocked', handleFeatureBlocked);
      window.removeEventListener('fintutto:success', handleSuccess);
    };
  }, [triggerCrossSell]);

  const renderRecommendation = () => {
    if (!isVisible || !recommendation) return null;

    const placement = recommendation.placement?.location || 'modal';

    if (placement === 'banner') {
      return (
        <CrossSellBanner 
          recommendation={recommendation}
          onAccept={handleClick}
          onDismiss={handleDismiss}
        />
      );
    }

    return (
      <CrossSellModal 
        recommendation={recommendation}
        onAccept={handleClick}
        onDismiss={handleDismiss}
      />
    );
  };

  return (
    <CrossSellContext.Provider value={{ triggerCrossSell }}>
      {children}
      {renderRecommendation()}
    </CrossSellContext.Provider>
  );
}

export const useCrossSell = () => {
  const context = useContext(CrossSellContext);
  if (!context) {
    throw new Error('useCrossSell must be used within CrossSellProvider');
  }
  return context;
};