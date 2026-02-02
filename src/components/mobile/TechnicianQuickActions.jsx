import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Wrench, MapPin, Clock, QrCode, FileText, ClipboardCheck } from 'lucide-react';
import { createPageUrl } from '../../utils';
import { Link } from 'react-router-dom';

export default function TechnicianQuickActions() {
    const quickActions = [
        {
            icon: QrCode,
            label: 'Asset scannen',
            href: createPageUrl('Assets'),
            color: 'bg-blue-500',
            description: 'QR-Code scannen'
        },
        {
            icon: Wrench,
            label: 'Wartung',
            href: createPageUrl('Assets'),
            color: 'bg-orange-500',
            description: 'Wartung durchführen'
        },
        {
            icon: Camera,
            label: 'Foto',
            href: createPageUrl('CapturePhoto'),
            color: 'bg-purple-500',
            description: 'Dokumentation'
        },
        {
            icon: Clock,
            label: 'Zeit',
            href: createPageUrl('TimeTracking'),
            color: 'bg-green-500',
            description: 'Zeiterfassung'
        },
        {
            icon: MapPin,
            label: 'Standort',
            href: createPageUrl('Assets'),
            color: 'bg-red-500',
            description: 'Asset-Standort'
        },
        {
            icon: FileText,
            label: 'Bericht',
            href: createPageUrl('Tasks'),
            color: 'bg-indigo-500',
            description: 'Neuer Bericht'
        },
        {
            icon: ClipboardCheck,
            label: 'Inventur',
            href: createPageUrl('MobileInventoryCheck'),
            color: 'bg-teal-500',
            description: 'Bestandsprüfung'
        }
    ];

    return (
        <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Schnellzugriff</h3>
            <div className="grid grid-cols-3 gap-3">
                {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                        <Link key={index} to={action.href}>
                            <button className="w-full flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors">
                                <div className={`${action.color} p-3 rounded-full shadow-sm`}>
                                    <Icon className="w-5 h-5 text-white" />
                                </div>
                                <div className="text-center">
                                    <div className="text-xs font-medium text-gray-900">{action.label}</div>
                                    <div className="text-[10px] text-gray-500">{action.description}</div>
                                </div>
                            </button>
                        </Link>
                    );
                })}
            </div>
        </Card>
    );
}