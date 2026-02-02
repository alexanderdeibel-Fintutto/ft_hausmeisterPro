import React from 'react';
import { Link } from 'react-router-dom';
import { 
    Gauge, 
    Snowflake, 
    Package, 
    ClipboardCheck, 
    Camera, 
    FileText 
} from 'lucide-react';
import { createPageUrl } from '../utils';
import { Card } from '@/components/ui/card';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import { KIFloatingButton } from '../components/integrations/ki';
import CaptureOption from '../components/hausmeister/CaptureOption.jsx';

export default function Capture() {
    const captureOptions = [
        {
            title: 'Zähler ablesen',
            icon: Gauge,
            path: createPageUrl('CaptureMeter'),
            color: 'bg-blue-500',
            iconColor: 'text-blue-500',
            requiredTier: 'starter'
        },
        {
            title: 'Winterdienst',
            icon: Snowflake,
            path: createPageUrl('CaptureWinter'),
            color: 'bg-cyan-500',
            iconColor: 'text-cyan-500',
            requiredTier: 'pro'
        },
        {
            title: 'Material buchen',
            icon: Package,
            path: createPageUrl('CaptureMaterial'),
            color: 'bg-purple-500',
            iconColor: 'text-purple-500',
            requiredTier: 'pro'
        },
        {
            title: 'Prüfprotokoll',
            icon: ClipboardCheck,
            path: createPageUrl('CaptureInspection'),
            color: 'bg-orange-500',
            iconColor: 'text-orange-500',
            requiredTier: 'pro'
        },
        {
            title: 'Foto dokumentieren',
            icon: Camera,
            path: createPageUrl('CapturePhoto'),
            color: 'bg-pink-500',
            iconColor: 'text-pink-500',
            requiredTier: 'starter'
        },
        {
            title: 'Sonstiges',
            icon: FileText,
            path: createPageUrl('CaptureOther'),
            color: 'bg-gray-500',
            iconColor: 'text-gray-500',
            requiredTier: 'free'
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <HausmeisterHeader />
            
            <div className="p-4">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Erfassen
                    </h1>
                    <p className="text-gray-600">
                        Was möchtest du dokumentieren?
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {captureOptions.map((option) => (
                        <CaptureOption key={option.path} option={option} />
                    ))}
                </div>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'capture',
                    help_text: 'Ich kann dir bei der Auswahl helfen'
                }}
            />

            <BottomNav />
        </div>
    );
}