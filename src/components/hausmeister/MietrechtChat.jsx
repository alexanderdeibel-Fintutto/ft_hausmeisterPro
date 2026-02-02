import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Scale, ExternalLink, Lightbulb, AlertTriangle, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function MietrechtChat({ 
  userType = null,
  appSource = 'hausmeisterpro',
  contextData = null,
  existingChatId = null,
  onClose
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(existingChatId);
  const [suggestedTool, setSuggestedTool] = useState(null);
  const [crossSell, setCrossSell] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage = userType === 'vermieter'
        ? 'Hallo! Ich bin dein Mietrecht-Assistent. Wie kann ich dir als Vermieter heute helfen? 🏠'
        : userType === 'mieter'
          ? 'Hallo! Ich bin dein Mietrecht-Assistent. Wie kann ich dir als Mieter heute helfen? 🏠'
          : 'Hallo! Ich bin dein Mietrecht-Assistent. Bist du Mieter oder Vermieter? Wie kann ich dir helfen? 🏠';
      
      setMessages([{
        role: 'assistant',
        content: welcomeMessage,
        timestamp: new Date().toISOString()
      }]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setSuggestedTool(null);

    try {
      const response = await base44.functions.invoke('mietrechtChat', {
        message: input,
        chat_id: chatId,
        user_type: userType,
        app_source: appSource,
        context_data: contextData
      });

      setChatId(response.data.chat_id);

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.data.response.message,
        timestamp: new Date().toISOString(),
        metadata: response.data.response
      }]);

      if (response.data.suggested_tool) {
        setSuggestedTool(response.data.suggested_tool);
      }

      if (response.data.cross_sell) {
        setCrossSell(response.data.cross_sell);
      }

    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Entschuldigung, es gab einen Fehler. Bitte versuche es erneut.',
        timestamp: new Date().toISOString(),
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 rounded-lg shadow-xl border border-gray-700">
      
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-700 bg-gradient-to-r from-emerald-900 to-blue-900 rounded-t-lg">
        <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
          <Scale className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-100">Mietrecht-Assistent</h3>
          <p className="text-sm text-gray-300">Deine Fragen zum deutschen Mietrecht</p>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-300" />
          </button>
        )}
      </div>

      {/* Disclaimer */}
      <div className="px-4 py-2 bg-yellow-900/30 border-b border-yellow-700 text-xs text-yellow-300 flex items-center gap-2">
        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
        <span>Dies ist keine Rechtsberatung. Bei wichtigen Entscheidungen einen Anwalt konsultieren.</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900">
        {messages.map((msg, index) => (
          <div 
            key={index}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] rounded-lg p-3 ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white' 
                : msg.isError 
                  ? 'bg-red-900/30 text-red-300 border border-red-700'
                  : 'bg-gray-800 text-gray-200 border border-gray-700'
            }`}>
              <div className="whitespace-pre-wrap text-sm">
                {formatMessage(msg.content)}
              </div>
              
              {msg.metadata?.complexity === 'komplex' && (
                <div className="mt-2 text-xs text-orange-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Komplexer Fall - Anwalt empfohlen
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Tool */}
      {suggestedTool && (
        <div className="mx-4 mb-2 p-3 bg-blue-900/30 border border-blue-700 rounded-lg">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-blue-200">{suggestedTool.icon} {suggestedTool.name}</p>
              <p className="text-sm text-blue-300">{suggestedTool.description}</p>
            </div>
            <a 
              href={suggestedTool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
            >
              Öffnen
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {/* Cross-Sell */}
      {crossSell && crossSell.priority !== 'low' && (
        <div className="mx-4 mb-2 p-3 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-700 rounded-lg">
          <p className="text-sm text-gray-300 mb-2">{crossSell.message}</p>
          <a 
            href={crossSell.url}
            className="inline-flex items-center gap-1 text-sm font-medium text-purple-400 hover:text-purple-300"
          >
            {crossSell.cta}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-700 bg-gray-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Stelle deine Frage zum Mietrecht..."
            className="flex-1 px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            'Nebenkosten prüfen',
            'Mieterhöhung',
            'Kündigung',
            'Mängel melden'
          ].map((action) => (
            <button
              key={action}
              onClick={() => setInput(action)}
              className="px-3 py-1 text-xs bg-gray-700 text-gray-300 rounded-full hover:bg-gray-600 transition-colors"
            >
              {action}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatMessage(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}