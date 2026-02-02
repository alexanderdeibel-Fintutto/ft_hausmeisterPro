import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useSubscriptionTier from '../../hooks/useSubscriptionTier';
import { createPageUrl } from '../../../utils';

export default function KIFeatureGate({ children, feature = 'ki_access' }) {
    const navigate = useNavigate();
    const { tier, hasFeature } = useSubscriptionTier();

    if (hasFeature(feature)) {
        return children;
    }

    return (
        <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100/50">
            <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">
                    <Sparkles className="w-12 h-12 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    KI-Assistent verfügbar ab Pro
                </h3>
                <p className="text-gray-600 mb-6">
                    Upgraden Sie auf den Pro-Plan um den KI-Assistent für erweiterte Unterstützung zu nutzen.
                </p>
                <div className="space-y-2">
                    <Button
                        onClick={() => navigate(createPageUrl('HausmeisterProPricing'))}
                        className="w-full bg-orange-600 hover:bg-orange-700"
                    >
                        Zum Pro-Plan upgraden
                    </Button>
                    <p className="text-xs text-gray-600 mt-4">
                        Aktueller Plan: <span className="font-semibold capitalize">{tier}</span>
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}