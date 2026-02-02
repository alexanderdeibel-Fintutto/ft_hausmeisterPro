import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Check, X } from 'lucide-react';

export default function InlineEditor({ 
  value = '', 
  onSave = null,
  onCancel = null,
  type = 'text',
  placeholder = 'Edit...'
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleSave = async () => {
    if (onSave) {
      await onSave(tempValue);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(value);
    setIsEditing(false);
    if (onCancel) onCancel();
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          autoFocus
          type={type}
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          placeholder={placeholder}
          className="text-sm h-8"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') handleCancel();
          }}
        />
        <button
          onClick={handleSave}
          className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
        >
          <Check className="w-4 h-4" />
        </button>
        <button
          onClick={handleCancel}
          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      className="px-2 py-1 rounded hover:bg-blue-50 cursor-pointer transition-colors text-sm"
      title="Doppelklick zum Bearbeiten"
    >
      {value || <span className="text-gray-400 italic">{placeholder}</span>}
    </div>
  );
}