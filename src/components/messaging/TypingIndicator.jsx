import React from 'react';

export default function TypingIndicator({ typingUsers, maxUsers = 3 }) {
  if (!typingUsers || typingUsers.length === 0) return null;

  const displayCount = Math.min(typingUsers.length, maxUsers);
  const userText = displayCount === 1 ? 'Jemand' : `${displayCount} Personen`;

  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 italic py-2">
      <div className="flex gap-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span>{userText} tippt...</span>
    </div>
  );
}