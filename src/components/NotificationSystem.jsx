import React, { useCallback, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Bell, CheckCircle, AlertCircle, Info } from 'lucide-react';

export const NotificationManager = {
  success: (message, description) => {
    toast.success(message, { description });
  },
  error: (message, description) => {
    toast.error(message, { description });
  },
  info: (message, description) => {
    toast.info(message, { description });
  },
  loading: (message) => {
    toast.loading(message);
  },
  dismiss: (id) => {
    toast.dismiss(id);
  }
};

export function useNotification() {
  return NotificationManager;
}

export default function NotificationSystem() {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState('default');

  useEffect(() => {
    if ('Notification' in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isSupported) return false;
    
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    } catch (error) {
      console.error('Notification permission error:', error);
      return false;
    }
  }, [isSupported]);

  const sendNotification = useCallback((title, options = {}) => {
    if (!isSupported || permission !== 'granted') return false;
    
    try {
      new Notification(title, {
        icon: '/icon.png',
        badge: '/badge.png',
        ...options
      });
      return true;
    } catch (error) {
      console.error('Notification error:', error);
      return false;
    }
  }, [isSupported, permission]);

  return {
    isSupported,
    permission,
    requestPermission,
    sendNotification
  };
}