import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Brain, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function AIMultiLLMChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState('anthropic');
  const [loading, setLoading] = useState(false);

  const models = [
    { id: 'anthropic', name: 'Claude 3 (Anthropic)', color: 'bg-purple-100' },
    { id: 'openai', name: 'GPT-4 (OpenAI)', color: 'bg-green-100' },
    { id: 'local', name: 'Local LLaMA', color: 'bg-blue-100' }
  ];

  const handleSend = async () => {
    if (!input.trim()) return;
    
    setMessages([...messages, { role: 'user', content: input, model: selectedModel }]);
    setLoading(true);

    try {
      const response = await base44.functions.invoke('aiMultiLLM', {
        prompt: input,
        model: selectedModel
      });
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.response, model: selectedModel }]);
      setInput('');
    } catch (err) {
      toast.error('AI Fehler: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="h-96 flex flex-col">
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Multi-LLM Chat
          </span>
          <div className="flex gap-1">
            {models.map(m => (
              <Badge
                key={m.id}
                className={`cursor-pointer text-xs ${selectedModel === m.id ? m.color : 'bg-gray-100'}`}
                onClick={() => setSelectedModel(m.id)}
              >
                {m.name.split('(')[0]}
              </Badge>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto mb-3 space-y-2">
          {messages.map((msg, idx) => (
            <div key={idx} className={`text-xs ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
              <div className={`inline-block p-2 rounded ${msg.role === 'user' ? 'bg-blue-100' : 'bg-gray-100'}`}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-1">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Nachricht..."
            className="text-xs"
          />
          <Button onClick={handleSend} disabled={loading} size="sm" className="gap-1">
            <Send className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}