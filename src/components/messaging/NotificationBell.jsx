import React, { useState, useEffect } from 'react';
import { 
  getUnreadNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  subscribeToNotifications 
} from '../services/messaging';
import { Bell, Check, CheckCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getCurrentUser } from '../services/supabase';

export function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  
  useEffect(() => {
    loadNotifications();
    setupRealtimeSubscription();
  }, []);
  
  async function loadNotifications() {
    setLoading(true);
    const unread = await getUnreadNotifications();
    setNotifications(unread);
    setUnreadCount(unread.length);
    setLoading(false);
  }
  
  async function setupRealtimeSubscription() {
    const user = await getCurrentUser();
    if (!user) return;
    
    const subscription = subscribeToNotifications(user.id, (newNotification) => {
      setNotifications(prev => [newNotification, ...prev]);
      setUnreadCount(prev => prev + 1);
      
      // Optional: Browser-Benachrichtigung
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(newNotification.title, {
          body: newNotification.message,
          icon: '/icon-192.png'
        });
      }
    });
    
    return () => subscription.unsubscribe();
  }
  
  async function handleMarkRead(notification) {
    await markNotificationRead(notification.id);
    setNotifications(prev => prev.filter(n => n.id !== notification.id));
    setUnreadCount(prev => Math.max(0, prev - 1));
  }
  
  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications([]);
    setUnreadCount(0);
  }
  
  async function handleNotificationClick(notification) {
    await handleMarkRead(notification);
    
    // Navigation zur Conversation/Task
    if (notification.conversation_id) {
      window.location.href = `?page=Messages&conversation=${notification.conversation_id}`;
    } else if (notification.task_id) {
      window.location.href = `?page=TaskDetail&id=${notification.task_id}`;
    }
  }
  
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell size={20} />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-600 text-white text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-96 p-0">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between bg-gray-50">
          <h3 className="font-semibold">Benachrichtigungen</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllRead}
              className="text-xs"
            >
              <CheckCheck size={14} className="mr-1" />
              Alle gelesen
            </Button>
          )}
        </div>
        
        {/* Liste */}
        <div className="max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-gray-400" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
              <Bell size={48} className="mb-2 opacity-50" />
              <p className="text-sm">Keine neuen Benachrichtigungen</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map(notification => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={() => handleMarkRead(notification)}
                  onClick={() => handleNotificationClick(notification)}
                />
              ))}
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationItem({ notification, onMarkRead, onClick }) {
  const typeColors = {
    message: 'bg-blue-100 text-blue-600',
    task_created: 'bg-green-100 text-green-600',
    task_updated: 'bg-yellow-100 text-yellow-600',
    task_completed: 'bg-purple-100 text-purple-600',
    document_shared: 'bg-orange-100 text-orange-600',
    mention: 'bg-red-100 text-red-600'
  };
  
  const color = typeColors[notification.notification_type] || 'bg-gray-100 text-gray-600';
  
  return (
    <div 
      className="p-4 hover:bg-gray-50 cursor-pointer transition-colors group"
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full ${color} flex-shrink-0`}>
          <Bell size={16} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm mb-1">{notification.title}</h4>
          <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {formatTimestamp(notification.created_at)}
            </span>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onMarkRead();
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Check size={14} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Gerade eben';
  if (diffMins < 60) return `vor ${diffMins} Min.`;
  if (diffHours < 24) return `vor ${diffHours} Std.`;
  if (diffDays === 1) return 'Gestern';
  if (diffDays < 7) return `vor ${diffDays} Tagen`;
  
  return date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short'
  });
}