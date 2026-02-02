import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';
import { toast } from 'sonner';

const COMMON_TAGS = ['wichtig', 'wartung', 'rechnung', 'versicherung', 'sicherheit', 'notfall', 'abgelegt', 'genehmigt'];

export default function DocumentTagger({ documentId, onTagsChange }) {
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    loadTags();
  }, [documentId]);

  const loadTags = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('tags')
        .eq('id', documentId)
        .single();

      if (error) throw error;
      setTags(data?.tags || []);
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const handleAddTag = async (tag) => {
    const normalizedTag = tag.trim().toLowerCase();
    if (!normalizedTag || tags.includes(normalizedTag)) {
      toast.error('Tag ungültig oder doppelt');
      return;
    }

    try {
      const updatedTags = [...tags, normalizedTag];
      const { error } = await supabase
        .from('documents')
        .update({ tags: updatedTags })
        .eq('id', documentId);

      if (error) throw error;
      setTags(updatedTags);
      setNewTag('');
      setShowSuggestions(false);
      onTagsChange?.(updatedTags);
    } catch (error) {
      console.error('Error adding tag:', error);
      toast.error('Fehler beim Hinzufügen');
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    try {
      const updatedTags = tags.filter(t => t !== tagToRemove);
      const { error } = await supabase
        .from('documents')
        .update({ tags: updatedTags })
        .eq('id', documentId);

      if (error) throw error;
      setTags(updatedTags);
      onTagsChange?.(updatedTags);
    } catch (error) {
      console.error('Error removing tag:', error);
      toast.error('Fehler beim Entfernen');
    }
  };

  const suggestions = COMMON_TAGS.filter(
    tag => !tags.includes(tag) && tag.includes(newTag.toLowerCase())
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {tags.map(tag => (
          <Badge key={tag} className="flex items-center gap-1 bg-blue-100 text-blue-800">
            {tag}
            <button
              onClick={() => handleRemoveTag(tag)}
              className="hover:text-blue-600"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>

      <div className="relative">
        <div className="flex gap-1">
          <input
            type="text"
            placeholder="Tag hinzufügen..."
            value={newTag}
            onChange={(e) => {
              setNewTag(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleAddTag(newTag);
              }
            }}
            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
          />
          <Button
            onClick={() => handleAddTag(newTag)}
            size="sm"
            className="h-7 w-7 p-0"
            variant="outline"
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded shadow-sm z-10">
            {suggestions.map(tag => (
              <button
                key={tag}
                onClick={() => handleAddTag(tag)}
                className="w-full text-left px-2 py-1 text-xs hover:bg-blue-50"
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}