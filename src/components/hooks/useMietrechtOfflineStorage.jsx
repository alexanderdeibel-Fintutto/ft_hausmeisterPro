import { useEffect, useState } from 'react';

export const useMietrechtOfflineStorage = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const saveConversationLocally = (conversation) => {
    try {
      const stored = JSON.parse(localStorage.getItem('mietrecht_conversations') || '[]');
      const exists = stored.findIndex(c => c.id === conversation.id);
      
      if (exists >= 0) {
        stored[exists] = { ...stored[exists], ...conversation, last_synced: new Date().toISOString() };
      } else {
        stored.push({ ...conversation, last_synced: new Date().toISOString() });
      }
      
      localStorage.setItem('mietrecht_conversations', JSON.stringify(stored));
      return true;
    } catch (err) {
      console.error('Offline storage error:', err);
      return false;
    }
  };

  const getLocalConversations = () => {
    try {
      return JSON.parse(localStorage.getItem('mietrecht_conversations') || '[]');
    } catch {
      return [];
    }
  };

  const getLocalConversation = (id) => {
    const conversations = getLocalConversations();
    return conversations.find(c => c.id === id);
  };

  const clearLocalConversations = () => {
    localStorage.removeItem('mietrecht_conversations');
  };

  return {
    isOffline,
    saveConversationLocally,
    getLocalConversations,
    getLocalConversation,
    clearLocalConversations
  };
};