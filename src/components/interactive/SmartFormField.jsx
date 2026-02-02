import React from 'react';
import { useSmartDefaults } from '@/components/hooks/useSmartDefaults';
import { Input } from '@/components/ui/input';
import { Lightbulb } from 'lucide-react';

export default function SmartFormField({
  name,
  label,
  value,
  onChange,
  type = 'text',
  context = {}
}) {
  const { suggestion, loading, confidence, acceptSuggestion } = useSmartDefaults(name, context);

  const handleAcceptSuggestion = () => {
    const suggestionValue = acceptSuggestion();
    onChange({ target: { value: suggestionValue } });
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">
        {label}
        {suggestion && (
          <button
            type="button"
            onClick={handleAcceptSuggestion}
            className="ml-2 inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded"
            title={`KI-Vorschlag (${Math.round(confidence)}% sicher)`}
          >
            <Lightbulb className="w-3 h-3" />
            {suggestion}
          </button>
        )}
      </label>
      <Input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={suggestion || `Enter ${label.toLowerCase()}`}
      />
    </div>
  );
}