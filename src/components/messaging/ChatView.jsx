import React, { useState, useEffect, useRef } from 'react';
import { 
  getMessages, 
  sendMessage, 
  sendImageMessage,
  subscribeToConversation,
  getConversation,
  updateTypingIndicator,
  subscribeToTyping,
  addReaction,
  removeReaction,
  getMessageReactions
} from '../services/messaging';
import { Send, Image, Paperclip, Check, CheckCheck, Loader2, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '../services/supabase';
import MessageReactions from './MessageReactions';
import TypingIndicator from './TypingIndicator';

export default function ChatView({ conversationId, onBack, compact = false }) {
  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const [reactions, setReactions] = useState({});
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  
  // User ID laden
  useEffect(() => {
    getCurrentUser().then(user => setCurrentUserId(user?.id));
  }, []);
  
  // Nachrichten laden
  useEffect(() => {
    if (!conversationId) return;
    
    loadConversation();
    loadMessages();
    
    // Realtime Subscription für Nachrichten
    const subscription = subscribeToConversation(conversationId, (newMessage) => {
      setMessages(prev => {
        // Verhindere Duplikate
        if (prev.some(m => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
      scrollToBottom();
    });

    // Realtime Subscription für Typing Indicators
    const unsubscribeTyping = subscribeToTyping(conversationId, (payload) => {
      if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
        const { user_id, is_typing } = payload.new;
        setTypingUsers(prev => {
          if (is_typing && user_id !== currentUserId) {
            return [...new Set([...prev, user_id])];
          } else {
            return prev.filter(id => id !== user_id);
          }
        });
      }
    });
    
    return () => {
      subscription.unsubscribe();
      unsubscribeTyping();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [conversationId, currentUserId]);
  
  async function loadConversation() {
    const data = await getConversation(conversationId);
    setConversation(data);
  }
  
  async function loadMessages() {
    setLoading(true);
    const data = await getMessages(conversationId);
    setMessages(data);
    
    // Load reactions
    const messageIds = data.map(m => m.id);
    if (messageIds.length > 0) {
      const reactionData = await getMessageReactions(messageIds);
      const reactionsMap = {};
      reactionData.forEach(r => {
        if (!reactionsMap[r.message_id]) {
          reactionsMap[r.message_id] = [];
        }
        reactionsMap[r.message_id].push(r);
      });
      setReactions(reactionsMap);
    }
    
    setLoading(false);
    setTimeout(scrollToBottom, 100);
  }
  
  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }
  
  async function handleSend() {
    if (!input.trim() || sending) return;
    
    setSending(true);
    await updateTypingIndicator(conversationId, false);
    const result = await sendMessage(conversationId, input);
    setSending(false);
    
    if (result.success) {
      setInput('');
      // Nachricht wird via Realtime hinzugefügt
    }
  }

  function handleInputChange(e) {
    setInput(e.target.value);
    
    // Update typing indicator
    clearTimeout(typingTimeoutRef.current);
    updateTypingIndicator(conversationId, true);
    
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingIndicator(conversationId, false);
    }, 3000);
  }

  async function handleReaction(messageId, emoji) {
    try {
      const messageReactions = reactions[messageId] || [];
      const userReaction = messageReactions.find(
        r => r.user_id === currentUserId && r.emoji === emoji
      );

      if (userReaction) {
        await removeReaction(messageId, emoji);
      } else {
        await addReaction(messageId, emoji);
      }

      loadMessages();
    } catch (error) {
      console.error('Error handling reaction:', error);
    }
  }
  
  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setSending(true);
    const result = await sendImageMessage(conversationId, file);
    setSending(false);
    
    if (result.success) {
      // Nachricht wird via Realtime hinzugefügt
    }
  }
  
  const conversationTitle = conversation?.title || 
                           conversation?.task_title ||
                           'Chat';
  
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      {!compact && (
      <div className="p-4 border-b bg-white shadow-sm flex items-center gap-3">
        {onBack && (
          <Button variant="ghost" size="sm" onClick={onBack}>
            ← Zurück
          </Button>
        )}
        <div className="flex-1">
          <h3 className="font-semibold">{conversationTitle}</h3>
          {conversation?.task_status && (
            <span className="text-sm text-gray-500">
              Status: {conversation.task_status}
            </span>
          )}
          {conversation?.conversation_type && (
            <span className="text-xs text-gray-400 ml-2">
              ({conversation.conversation_type})
            </span>
          )}
        </div>
      </div>
      )}
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin text-gray-400" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            Noch keine Nachrichten. Schreibe die erste!
          </div>
        ) : (
          <>
             {messages.map(msg => (
               <div key={msg.id}>
                 <MessageBubble 
                   message={msg} 
                   isMine={msg.sender_id === currentUserId}
                 />
                 <MessageReactions
                   messageId={msg.id}
                   reactions={reactions[msg.id] || []}
                   currentUserId={currentUserId}
                   onReaction={handleReaction}
                 />
               </div>
             ))}
             <TypingIndicator typingUsers={typingUsers} />
             <div ref={messagesEndRef} />
           </>
          )}
      </div>
      
      {/* Input */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={sending}
          >
            <Image size={20} />
          </Button>
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Nachricht schreiben..."
            className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={sending}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            className="rounded-full"
            size="icon"
          >
            {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, isMine, reactions = [], currentUserId, onReaction }) {
  const isSystem = message.content_type === 'system' || message.content_type === 'status';
  
  if (isSystem) {
    return (
      <div className="flex justify-center">
        <span className="text-sm text-gray-500 bg-gray-200 px-3 py-1 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }
  
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] ${
        isMine 
          ? 'bg-blue-600 text-white' 
          : 'bg-white border'
      } rounded-2xl p-3 shadow-sm`}>
        {!isMine && (
          <div className="text-xs font-semibold mb-1 text-gray-700">
            {message.sender_name}
            <span className="font-normal text-gray-500 ml-1">
              ({message.sender_type})
            </span>
          </div>
        )}
        
        {/* Bild-Anhang */}
        {message.content_type === 'image' && message.message_attachments?.[0] && (
          <img 
            src={message.message_attachments[0].file_url}
            alt="Bild"
            className="rounded-lg mb-2 max-w-full cursor-pointer hover:opacity-90"
            onClick={() => window.open(message.message_attachments[0].file_url, '_blank')}
          />
        )}
        
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
        
        <div className={`flex items-center gap-1 text-xs mt-1 ${
          isMine ? 'text-blue-200' : 'text-gray-500'
        }`}>
          <span>
            {new Date(message.created_at).toLocaleTimeString('de-DE', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
          {isMine && (
            message.read_by?.length > 0 ? 
              <CheckCheck size={14} /> : 
              <Check size={14} />
          )}
        </div>
      </div>
    </div>
  );
}