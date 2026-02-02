import React, { useState, useEffect } from 'react';
import ChatView from '../components/messaging/ChatView';
import { ConversationList } from '../components/messaging/ConversationList';
import { MessageCircle } from 'lucide-react';

export default function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    // Responsive Detection
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // URL-Parameter prüfen (z.B. /messages?conversation=xxx)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const conversationId = params.get('conversation');
    if (conversationId) {
      setSelectedConversation({ id: conversationId });
    }
  }, []);
  
  const showList = !isMobile || !selectedConversation;
  const showChat = !isMobile || selectedConversation;
  
  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <MessageCircle className="text-blue-600" size={24} />
          <h1 className="text-xl font-bold">Nachrichten</h1>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-7xl mx-auto h-full flex">
          {/* Conversation List */}
          {showList && (
            <div className={`${
              isMobile ? 'w-full' : 'w-96 border-r'
            } bg-white`}>
              <ConversationList
                selectedId={selectedConversation?.id}
                onSelectConversation={(conv) => setSelectedConversation(conv)}
              />
            </div>
          )}
          
          {/* Chat View */}
          {showChat && (
            <div className={`${isMobile ? 'w-full' : 'flex-1'} bg-gray-50`}>
              {selectedConversation ? (
                <ChatView
                  conversationId={selectedConversation.id}
                  onBack={isMobile ? () => setSelectedConversation(null) : null}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-center">
                    <MessageCircle size={64} className="mx-auto mb-4 opacity-50" />
                    <p>Wähle eine Konversation aus</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}