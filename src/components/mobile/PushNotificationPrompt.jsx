import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function PushNotificationPrompt() {
    const [show, setShow] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        checkNotificationStatus();
    }, []);

    const checkNotificationStatus = async () => {
        if (!('Notification' in window)) return;
        
        const permission = Notification.permission;
        const hasSeenPrompt = localStorage.getItem('push_prompt_seen');
        
        if (permission === 'default' && !hasSeenPrompt && !dismissed) {
            setShow(true);
        }
    };

    const handleEnable = async () => {
        try {
            const permission = await Notification.requestPermission();
            
            if (permission === 'granted') {
                const registration = await navigator.serviceWorker.ready;
                
                const subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(
                        'BEl62iUYgUivxIkv69yViEuiBIa-Ib37J8jYmRPL1A2R_Ur3Y2_qqDZfFt4KHJaUKZV6_xP2Lq6ZP3RqJqL9qKI'
                    )
                });

                const user = await base44.auth.me();
                const subscriptionData = subscription.toJSON();
                
                await base44.entities.PushSubscription.create({
                    user_id: user.id,
                    user_email: user.email,
                    endpoint: subscriptionData.endpoint,
                    keys: subscriptionData.keys,
                    device_info: navigator.userAgent,
                    is_active: true
                });
                
                toast.success('Push-Benachrichtigungen aktiviert!');
                localStorage.setItem('push_prompt_seen', 'true');
                setShow(false);
            }
        } catch (error) {
            console.error('Push notification setup error:', error);
            toast.error('Fehler beim Aktivieren der Benachrichtigungen');
        }
    };

    const handleDismiss = () => {
        localStorage.setItem('push_prompt_seen', 'true');
        setShow(false);
        setDismissed(true);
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

    if (!show) return null;

    return (
        <div className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:bottom-4 md:max-w-md">
            <Card className="shadow-2xl border-2 border-blue-200">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                            <Bell className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                                Benachrichtigungen aktivieren?
                            </h3>
                            <p className="text-sm text-gray-600 mb-3">
                                Erhalten Sie wichtige Updates zu Wartungen, Zuweisungen und Aufgaben direkt auf Ihr Gerät.
                            </p>
                            <div className="flex gap-2">
                                <Button 
                                    size="sm" 
                                    onClick={handleEnable}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    Aktivieren
                                </Button>
                                <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={handleDismiss}
                                >
                                    Später
                                </Button>
                            </div>
                        </div>
                        <button 
                            onClick={handleDismiss}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}