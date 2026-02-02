import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MessageCircle } from 'lucide-react';

export default function MentionSystem() {
  const [text, setText] = useState('');
  const [mentionSuggestions] = useState([
    { id: 1, name: 'Sarah Mitchell', email: 'sarah@...' },
    { id: 2, name: 'John Smith', email: 'john@...' },
    { id: 3, name: 'Emma Johnson', email: 'emma@...' }
  ]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleChange = (e) => {
    setText(e.target.value);
    setShowSuggestions(e.target.value.includes('@'));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <MessageCircle className="w-4 h-4" />
          Mentions (@)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Input
          value={text}
          onChange={handleChange}
          placeholder="Tippen Sie @ um zu erwähnen..."
          className="text-xs"
        />
        {showSuggestions && (
          <div className="bg-gray-50 rounded p-2 space-y-1 max-h-32 overflow-y-auto">
            {mentionSuggestions.map(s => (
              <button
                key={s.id}
                className="w-full text-left p-1 hover:bg-gray-100 rounded text-xs"
                onClick={() => setText(text.replace('@', `@${s.name} `))}
              >
                <p className="font-medium">{s.name}</p>
                <p className="text-gray-600 text-xs">{s.email}</p>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}