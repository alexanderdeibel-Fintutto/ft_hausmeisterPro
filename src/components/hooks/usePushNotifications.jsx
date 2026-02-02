import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';

export function usePushNotifications(userId, orgId) {
  const subscriptionRef = useRef(null);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  const registerServiceWorker = async () => {
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        const registration = await navigator.serviceWorker.register(
          '/service-worker.js',
          { scope: '/' }
        );
        console.log('Service Worker registered:', registration);
      }
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  };

  const subscribeToPush = async () => {
    try {
      if (!('serviceWorker' in navigator && 'PushManager' in window)) {
        console.warn('Push notifications not supported');
        return null;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
        return null;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.REACT_APP_VAPID_PUBLIC_KEY
      });

      // Save subscription to database
      await supabase
        .from('push_subscriptions')
        .upsert(
          {
            user_id: userId,
            org_id: orgId,
            subscription: subscription.toJSON(),
            created_at: new Date().toISOString()
          },
          { onConflict: 'user_id,org_id' }
        );

      subscriptionRef.current = subscription;
      return subscription;
    } catch (error) {
      console.error('Error subscribing to push:', error);
      return null;
    }
  };

  const unsubscribeFromPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();
        
        await supabase
          .from('push_subscriptions')
          .delete()
          .eq('user_id', userId)
          .eq('org_id', orgId);
      }

      subscriptionRef.current = null;
    } catch (error) {
      console.error('Error unsubscribing from push:', error);
    }
  };

  const checkSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      return !!subscription;
    } catch (error) {
      return false;
    }
  };

  return {
    subscribeToPush,
    unsubscribeFromPush,
    checkSubscription
  };
}