import React, { useState, useEffect } from 'react';
import { getTaskConversation, createTaskConversation } from '../services/messaging';
import ChatView from './ChatView';
import { MessageSquare, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function TaskChatWidget({ taskId, taskTitle, orgId, buildingId }) {
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    loadConversation();
  }, [taskId]);

  const loadConversation = async () => {
    try {
      setLoading(true);
      const conv = await getTaskConversation(taskId);
      if (conv) {
        setConversation(conv);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const createConversation = async () => {
    try {
      setLoading(true);
      const conv = await createTaskConversation({
        taskId,
        title: `Task: ${taskTitle}`,
        buildingId,
        orgId
      });
      setConversation(conv);
      setShowChat(true);
    } catch (error) {
      console.error('Error creating conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Lade Chat...</span>
        </div>
      </Card>
    );
  }

  if (!conversation) {
    return (
      <Card className="p-4">
        <Button
          onClick={createConversation}
          className="w-full"
          variant="outline"
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Chat für diese Aufgabe starten
        </Button>
      </Card>
    );
  }

  if (!showChat) {
    return (
      <Card className="p-4">
        <Button
          onClick={() => setShowChat(true)}
          className="w-full"
          variant="outline"
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Task-Chat öffnen
        </Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Task-Chat</h3>
        <Button
          onClick={() => setShowChat(false)}
          variant="ghost"
          size="sm"
        >
          Minimieren
        </Button>
      </div>
      <div className="h-96">
        <ChatView conversationId={conversation.id} compact />
      </div>
    </Card>
  );
}