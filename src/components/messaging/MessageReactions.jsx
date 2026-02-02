import React, { useState } from 'react';
import { Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COMMON_EMOJIS = ['👍', '❤️', '😊', '🎉', '🔥', '👏', '😂', '🚀'];

export default function MessageReactions({ messageId, reactions, currentUserId, onReaction }) {
  const [showPicker, setShowPicker] = useState(false);

  // Group reactions by emoji
  const groupedReactions = {};
  reactions?.forEach(r => {
    if (!groupedReactions[r.emoji]) {
      groupedReactions[r.emoji] = [];
    }
    groupedReactions[r.emoji].push(r.user_id);
  });

  const handleEmojiClick = (emoji) => {
    onReaction(messageId, emoji);
    setShowPicker(false);
  };

  return (
    <div className="flex items-center flex-wrap gap-1 mt-2">
      {Object.entries(groupedReactions).map(([emoji, userIds]) => (
        <button
          key={emoji}
          onClick={() => handleEmojiClick(emoji)}
          className={`px-2 py-1 rounded text-sm flex items-center gap-1 transition-colors ${
            userIds.includes(currentUserId)
              ? 'bg-blue-200 text-blue-900'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <span>{emoji}</span>
          {userIds.length > 1 && <span className="text-xs">{userIds.length}</span>}
        </button>
      ))}

      <div className="relative">
        <Button
          onClick={() => setShowPicker(!showPicker)}
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
        >
          <Smile className="w-4 h-4" />
        </Button>

        {showPicker && (
          <div className="absolute bottom-full mb-2 left-0 bg-white border rounded-lg p-2 shadow-lg z-50 grid grid-cols-4 gap-1">
            {COMMON_EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => handleEmojiClick(emoji)}
                className="text-xl hover:bg-gray-100 p-1 rounded transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}