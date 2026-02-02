import React, { useState, useEffect } from 'react';
import { getMyConversations } from '../services/messaging';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, FileText, Home, Users, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ConversationList({ onSelectConversation, selectedId, buildingId = null }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, direct, task, building
  
  useEffect(() => {
    loadConversations();
  }, [filter, buildingId]);
  
  async function loadConversations() {
    setLoading(true);
    const data = await getMyConversations({
      type: filter === 'all' ? null : filter,
      buildingId
    });
    setConversations(data);
    setLoading(false);
  }
  
  const filters = [
    { value: 'all', label: 'Alle', icon: MessageCircle },
    { value: 'direct', label: 'Direkt', icon: Users },
    { value: 'task', label: 'Aufgaben', icon: FileText },
    { value: 'building', label: 'Gebäude', icon: Home },
  ];
  
  return (
    <div className="flex flex-col h-full">
      {/* Filter */}
      <div className="p-4 border-b bg-white">
        <h2 className="text-lg font-semibold mb-3">Nachrichten</h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filters.map(f => {
            const Icon = f.icon;
            return (
              <Button
                key={f.value}
                variant={filter === f.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f.value)}
                className="flex-shrink-0"
              >
                <Icon size={16} className="mr-1" />
                {f.label}
              </Button>
            );
          })}
        </div>
      </div>
      
      {/* Liste */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-gray-400" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <MessageCircle size={48} className="mb-2 opacity-50" />
            <p>Keine Konversationen</p>
          </div>
        ) : (
          <div className="divide-y">
            {conversations.map(conv => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isSelected={conv.id === selectedId}
                onClick={() => onSelectConversation(conv)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ConversationItem({ conversation, isSelected, onClick }) {
  const hasUnread = conversation.unread_count > 0;
  
  // Icon basierend auf Typ
  const TypeIcon = {
    direct: Users,
    task: FileText,
    building: Home,
    unit: Home,
    document: FileText
  }[conversation.conversation_type] || MessageCircle;
  
  return (
    <div
      onClick={onClick}
      className={`p-4 cursor-pointer transition-colors ${
        isSelected 
          ? 'bg-blue-50 border-l-4 border-blue-600' 
          : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full ${
          hasUnread ? 'bg-blue-100' : 'bg-gray-100'
        }`}>
          <TypeIcon size={20} className={hasUnread ? 'text-blue-600' : 'text-gray-600'} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className={`font-medium truncate ${
              hasUnread ? 'font-semibold' : ''
            }`}>
              {conversation.title || conversation.task_title || 'Unbenannt'}
            </h3>
            {conversation.last_message_at && (
              <span className="text-xs text-gray-500 flex-shrink-0">
                {formatTimestamp(conversation.last_message_at)}
              </span>
            )}
          </div>
          
          {conversation.last_message && (
            <p className={`text-sm truncate ${
              hasUnread ? 'text-gray-900 font-medium' : 'text-gray-600'
            }`}>
              {conversation.last_message}
            </p>
          )}
          
          <div className="flex items-center gap-2 mt-2">
            {conversation.conversation_type && (
              <Badge variant="outline" className="text-xs">
                {conversation.conversation_type}
              </Badge>
            )}
            {conversation.task_status && (
              <Badge 
                variant={conversation.task_status === 'completed' ? 'default' : 'secondary'}
                className="text-xs"
              >
                {conversation.task_status}
              </Badge>
            )}
            {hasUnread && (
              <Badge className="bg-blue-600 text-white text-xs">
                {conversation.unread_count}
              </Badge>
            )}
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
  
  if (diffMins < 1) return 'Jetzt';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  
  return date.toLocaleDateString('de-DE', { 
    day: '2-digit', 
    month: '2-digit' 
  });
}