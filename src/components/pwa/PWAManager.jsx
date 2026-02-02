import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, X, Bell } from 'lucide-react';
import { toast } from 'sonner';

export default function PWAManager() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showInstallPrompt, setShowInstallPrompt] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);
    const [pushPermission, setPushPermission] = useState('default');

    useEffect(() => {
        // Check if already installed
        if (window.matchMedia('(display-mode: standalone)').matches) {
            setIsInstalled(true);
        }

        // Listen for install prompt
        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowInstallPrompt(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        // Check push notification permission
        if ('Notification' in window) {
            setPushPermission(Notification.permission);
        }

        // Register service worker
        registerServiceWorker();

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    }, []);

    const registerServiceWorker = async () => {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registriert:', registration);
            } catch (error) {
                console.error('Service Worker Registrierung fehlgeschlagen:', error);
            }
        }
    };

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            setIsInstalled(true);
            toast.success('App erfolgreich installiert!');
        }
        
        setDeferredPrompt(null);
        setShowInstallPrompt(false);
    };

    const requestPushPermission = async () => {
        if (!('Notification' in window)) {
            toast.error('Push-Benachrichtigungen werden nicht unterstützt');
            return;
        }

        try {
            const permission = await Notification.requestPermission();
            setPushPermission(permission);
            
            if (permission === 'granted') {
                toast.success('Push-Benachrichtigungen aktiviert');
                await subscribeToPush();
            } else {
                toast.error('Push-Benachrichtigungen abgelehnt');
            }
        } catch (error) {
            console.error('Push-Permission-Fehler:', error);
            toast.error('Fehler beim Aktivieren von Push-Benachrichtigungen');
        }
    };

    const subscribeToPush = async () => {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(
                    'BEl62iUYgUivxIkv69yViEuiBIa-Ib37J8jYmRPL1A2R_Ur3Y2_qqDZfFt4KHJaUKZV6_xP2Lq6ZP3RqJqL9qKI'
                )
            });
            
            // Subscription an Backend senden
            console.log('Push-Subscription:', subscription);
        } catch (error) {
            console.error('Push-Subscription-Fehler:', error);
        }
    };

    const urlBase64ToUint8Array = (base64String) => {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    };

    if (isInstalled && pushPermission === 'granted') {
        return null;
    }

    return (
        <>
            {showInstallPrompt && !isInstalled && (
                <Card className="fixed bottom-4 right-4 z-50 w-80 shadow-lg">
                    <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Download className="w-5 h-5 text-blue-600" />
                                <h4 className="font-semibold">App installieren</h4>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setShowInstallPrompt(false)}
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                            Installieren Sie HausmeisterPro für schnelleren Zugriff und Offline-Nutzung
                        </p>
                        <Button onClick={handleInstallClick} className="w-full">
                            Jetzt installieren
                        </Button>
                    </CardContent>
                </Card>
            )}

            {pushPermission !== 'granted' && (
                <Card className="fixed bottom-4 left-4 z-50 w-80 shadow-lg">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Bell className="w-5 h-5 text-blue-600" />
                            <h4 className="font-semibold">Benachrichtigungen</h4>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                            Erhalten Sie wichtige Updates und Erinnerungen
                        </p>
                        <Button onClick={requestPushPermission} className="w-full">
                            Benachrichtigungen aktivieren
                        </Button>
                    </CardContent>
                </Card>
            )}
        </>
    );
}