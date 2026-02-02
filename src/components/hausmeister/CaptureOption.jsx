import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Lock } from 'lucide-react';
import { useSubscription } from '../integrations/stripe';

const tierOrder = { free: 0, starter: 1, pro: 2, business: 3 };

export default function CaptureOption({ option }) {
    const { tier } = useSubscription();
    const Icon = option.icon;
    
    const hasAccess = tierOrder[tier] >= tierOrder[option.requiredTier];

    if (!hasAccess) {
        return (
            <Card className="p-6 h-full opacity-50 relative">
                <div className="flex flex-col items-center text-center gap-3 pointer-events-none">
                    <div className={`w-16 h-16 ${option.color} bg-opacity-10 rounded-2xl flex items-center justify-center relative`}>
                        <Icon className={`w-8 h-8 ${option.iconColor}`} />
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 rounded-2xl">
                            <Lock className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <h3 className="font-semibold text-gray-900">
                        {option.title}
                    </h3>
                    <p className="text-xs text-gray-600">
                        {option.requiredTier === 'starter' && 'Starter+'}
                        {option.requiredTier === 'pro' && 'Pro+'}
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <Link to={option.path}>
            <Card className="p-6 hover:shadow-md transition-shadow h-full">
                <div className="flex flex-col items-center text-center gap-3">
                    <div className={`w-16 h-16 ${option.color} bg-opacity-10 rounded-2xl flex items-center justify-center`}>
                        <Icon className={`w-8 h-8 ${option.iconColor}`} />
                    </div>
                    <h3 className="font-semibold text-gray-900">
                        {option.title}
                    </h3>
                </div>
            </Card>
        </Link>
    );
}