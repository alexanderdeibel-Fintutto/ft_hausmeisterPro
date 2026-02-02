import React, { useState, useEffect } from 'react';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CrossSellBanner({ trigger, dismissible = true }) {
    const [visible, setVisible] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        // Check if banner was dismissed
        const dismissedKey = `crosssell_dismissed_${trigger}`;
        const isDismissed = localStorage.getItem(dismissedKey);
        
        if (!isDismissed) {
            setVisible(true);
        }
    }, [trigger]);

    const handleDismiss = () => {
        const dismissedKey = `crosssell_dismissed_${trigger}`;
        localStorage.setItem(dismissedKey, 'true');
        setVisible(false);
        setDismissed(true);
    };

    const getBannerContent = () => {
        switch(trigger) {
            case 'meter_reading':
                return {
                    title: '📊 Zähler-App entdecken',
                    description: 'Mit der Zähler-App erfasst du Zählerstände per Foto-Scan in Sekunden!',
                    cta: 'Mehr erfahren',
                    link: 'https://fintutto.de/zaehler-app',
                    color: 'from-blue-500 to-cyan-500'
                };
            case 'winter_service':
                return {
                    title: '❄️ Winterdienst-Pro',
                    description: 'Dokumentiere Winterdienste automatisch mit GPS-Tracking und Wetter-Daten.',
                    cta: 'Jetzt upgraden',
                    link: '/Billing',
                    color: 'from-cyan-500 to-blue-500'
                };
            case 'own_clients':
                return {
                    title: '🚀 Eigene Kunden verwalten',
                    description: 'Du hast eigene Kunden? Mit HausmeisterPro Starter verwaltest du bis zu 25 Objekte.',
                    cta: 'Jetzt starten',
                    link: '/Billing',
                    color: 'from-emerald-500 to-green-500'
                };
            default:
                return null;
        }
    };

    const content = getBannerContent();

    if (!visible || dismissed || !content) return null;

    return (
        <Card className={`relative overflow-hidden mb-4 border-0 bg-gradient-to-r ${content.color}`}>
            <div className="p-4 text-white">
                {dismissible && (
                    <button
                        onClick={handleDismiss}
                        className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/20 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
                
                <div className="flex items-start gap-3">
                    <Sparkles className="w-6 h-6 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1">{content.title}</h3>
                        <p className="text-sm text-white/90 mb-3">{content.description}</p>
                        <Button
                            size="sm"
                            className="bg-white text-gray-900 hover:bg-white/90"
                            onClick={() => window.location.href = content.link}
                        >
                            {content.cta}
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </Card>
    );
}