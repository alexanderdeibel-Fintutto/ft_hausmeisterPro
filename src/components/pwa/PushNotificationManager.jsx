import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function PushNotificationManager() {
    useEffect(() => {
        setupPushNotifications();
    }, []);

    const setupPushNotifications = async () => {
        if (!('Notification' in window) || Notification.permission !== 'granted') {
            return;
        }

        try {
            const registration = await navigator.serviceWorker.ready;
            
            // Check if already subscribed
            let subscription = await registration.pushManager.getSubscription();
            
            if (!subscription) {
                subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(
                        'BEl62iUYgUivxIkv69yViEuiBIa-Ib37J8jYmRPL1A2R_Ur3Y2_qqDZfFt4KHJaUKZV6_xP2Lq6ZP3RqJqL9qKI'
                    )
                });
            }

            // Subscription an Backend senden
            await savePushSubscription(subscription);
        } catch (error) {
            console.error('Push-Setup-Fehler:', error);
        }
    };

    const savePushSubscription = async (subscription) => {
        try {
            const user = await base44.auth.me();
            const subscriptionData = subscription.toJSON();
            
            // Subscription in Datenbank speichern
            await base44.entities.PushSubscription.create({
                user_email: user.email,
                endpoint: subscriptionData.endpoint,
                keys: subscriptionData.keys,
                device_info: navigator.userAgent
            });
            
            console.log('Push-Subscription gespeichert für:', user.email);
        } catch (error) {
            console.error('Fehler beim Speichern der Subscription:', error);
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

    return null;
}