import React from 'react';
import { useAssetPermissions } from '../hooks/useAssetPermissions';
import { AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function AssetPermissionGate({ 
    children, 
    category, 
    action, 
    fallback = null,
    showMessage = true 
}) {
    const { hasPermission, isLoading } = useAssetPermissions();

    if (isLoading) {
        return <div className="animate-pulse h-8 bg-gray-200 rounded"></div>;
    }

    if (!hasPermission(category, action)) {
        if (!showMessage) return fallback;
        
        return fallback || (
            <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-6 text-center">
                    <AlertCircle className="w-12 h-12 text-orange-400 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Keine Berechtigung
                    </h3>
                    <p className="text-gray-600">
                        Sie haben keine Berechtigung für diese Aktion. Kontaktieren Sie Ihren Administrator.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return <>{children}</>;
}