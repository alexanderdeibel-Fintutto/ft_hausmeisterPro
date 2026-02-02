import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useSubscriptionTier from '../hooks/useSubscriptionTier';
import { createPageUrl } from '../../utils';

export default function FeatureGate({ 
    children, 
    feature,
    requiredTier = 'pro',
    fallback = null 
}) {
    const navigate = useNavigate();
    const { tier, hasFeature } = useSubscriptionTier();

    if (hasFeature(feature)) {
        return children;
    }

    if (fallback) {
        return fallback;
    }

    const featureNames = {
        ki_access: 'KI-Assistent',
        winter_service: 'Winterdienst-Modul',
        customer_portal: 'Kundenportal',
        api_access: 'API-Zugang'
    };

    return (
        <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">
                    <Lock className="w-12 h-12 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {featureNames[feature] || 'Feature'} verfügbar ab {requiredTier}
                </h3>
                <p className="text-gray-600 mb-6">
                    Upgraden Sie zu unserem {requiredTier}-Plan um diese Funktion freizuschalten.
                </p>
                <div className="space-y-2">
                    <Button
                        onClick={() => navigate(createPageUrl('HausmeisterProPricing'))}
                        className="w-full bg-yellow-600 hover:bg-yellow-700"
                    >
                        Jetzt upgraden
                    </Button>
                    <p className="text-xs text-gray-600 mt-4">
                        Ihr aktueller Plan: <span className="font-semibold capitalize">{tier}</span>
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}