import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Tag } from 'lucide-react';

export default function DocumentTaggingUI({ tags = [], onTagsChange, disabled = false }) {
  const [input, setInput] = useState('');
  const [suggestions] = useState([
    'wichtig', 'genehmigt', 'vorläufig', 'archiv', 'personal',
    'finanzen', 'verträge', 'fotos', 'berichte', 'vorlagen'
  ]);

  const handleAddTag = () => {
    const tag = input.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      onTagsChange([...tags, tag]);
      setInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    onTagsChange(tags.filter(t => t !== tag));
  };

  const handleSuggestionClick = (suggestion) => {
    if (!tags.includes(suggestion)) {
      onTagsChange([...tags, suggestion]);
      setInput('');
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Tags</label>
      
      <div className="flex gap-2">
        <Input
          placeholder="Tag eingeben..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddTag();
            }
          }}
          disabled={disabled}
          className="flex-1"
        />
        <Button
          type="button"
          onClick={handleAddTag}
          disabled={!input.trim() || disabled}
          size="sm"
          variant="outline"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="flex items-center gap-1 px-3 py-1"
            >
              <Tag className="w-3 h-3" />
              {tag}
              <X
                className="w-3 h-3 cursor-pointer hover:opacity-70"
                onClick={() => handleRemoveTag(tag)}
              />
            </Badge>
          ))}
        </div>
      )}

      {input === '' && suggestions.length > 0 && (
        <div className="pt-2">
          <p className="text-xs text-gray-600 mb-2">Vorschläge:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions
              .filter(s => !tags.includes(s))
              .slice(0, 5)
              .map((suggestion) => (
                <Button
                  key={suggestion}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  disabled={disabled}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                >
                  {suggestion}
                </Button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}