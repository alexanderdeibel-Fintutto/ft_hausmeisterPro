import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Sparkles } from 'lucide-react';
import useSubscriptionTier from '../../hooks/useSubscriptionTier';
import { createPageUrl } from '../../../utils';

export default function UpgradePrompt({ 
    feature = 'ki_access',
    title = 'Upgrade für Premium Features',
    message = 'Erhalten Sie Zugang zu exklusiven Features',
    dismissible = true
}) {
    const navigate = useNavigate();
    const { hasFeature, tier } = useSubscriptionTier();
    const [isDismissed, setIsDismissed] = useState(false);

    // Don't show if user already has feature
    if (hasFeature(feature) || isDismissed) {
        return null;
    }

    return (
        <div className="fixed bottom-6 right-6 max-w-sm animate-in fade-in slide-in-from-bottom-5 z-40">
            <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-orange-50 shadow-lg">
                <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-pink-600 flex-shrink-0" />
                            <h4 className="font-semibold text-gray-900">{title}</h4>
                        </div>
                        {dismissible && (
                            <button
                                onClick={() => setIsDismissed(true)}
                                className="text-gray-400 hover:text-gray-600 p-1"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <p className="text-sm text-gray-600 mb-4">{message}</p>

                    <div className="flex gap-2">
                        <Button
                            onClick={() => navigate(createPageUrl('HausmeisterProPricing'))}
                            size="sm"
                            className="flex-1 bg-pink-600 hover:bg-pink-700"
                        >
                            Upgraden
                        </Button>
                        {dismissible && (
                            <Button
                                onClick={() => setIsDismissed(true)}
                                size="sm"
                                variant="outline"
                            >
                                Später
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}