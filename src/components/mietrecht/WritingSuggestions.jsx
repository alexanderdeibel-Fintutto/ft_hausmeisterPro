import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Lightbulb, Check, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function WritingSuggestions({ text, onApplySuggestion }) {
  const [suggestions, setSuggestions] = useState([]);
  const [improved, setImproved] = useState('');
  const [loading, setLoading] = useState(false);
  const [clarityScore, setClarityScore] = useState(0);

  useEffect(() => {
    if (!text || text.length < 10) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      fetchSuggestions();
    }, 1500);

    return () => clearTimeout(timer);
  }, [text]);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('suggestWritingImprovements', {
        text: text
      });

      setSuggestions(response.suggestions || []);
      setImproved(response.improved_text || '');
      setClarityScore(response.clarity_score || 0);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!text || text.length < 10 || suggestions.length === 0) {
    return null;
  }

  const typeIcons = {
    grammar: '✏️',
    clarity: '💡',
    tone: '🎯',
    completeness: '📝'
  };

  const typeLabels = {
    grammar: 'Grammatik',
    clarity: 'Klarheit',
    tone: 'Tonalität',
    completeness: 'Vollständigkeit'
  };

  return (
    <div className="mt-4 space-y-3">
      {/* Clarity Score Bar */}
      <div className="flex items-center gap-2 text-xs">
        <Zap className="w-4 h-4 text-yellow-500" />
        <span className="text-gray-600">Klarheit:</span>
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div
            className={`h-full rounded-full transition-all ${
              clarityScore >= 70 ? 'bg-green-500' :
              clarityScore >= 40 ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${clarityScore}%` }}
          />
        </div>
        <span className="font-medium text-gray-700">{clarityScore}%</span>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <Card className="bg-blue-50 border-blue-200 p-3">
          <div className="space-y-2">
            {suggestions.map((sugg, idx) => (
              <div key={idx} className="flex gap-2 text-sm">
                <span className="text-lg">{typeIcons[sugg.type]}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-800">
                    {typeLabels[sugg.type]}: {sugg.original}
                  </div>
                  <div className="text-gray-600">
                    → <span className="font-medium text-green-700">{sugg.suggestion}</span>
                  </div>
                  <div className="text-xs text-gray-500 italic">{sugg.reason}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Improved Version */}
      {improved && improved !== text && (
        <div className="flex gap-2 items-start">
          <div className="flex-1">
            <p className="text-xs text-gray-500 mb-1">💡 Verbesserte Version:</p>
            <p className="text-sm bg-white border border-green-200 rounded p-2 text-gray-800">
              {improved}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onApplySuggestion(improved)}
            className="mt-1 bg-green-50 border-green-300 hover:bg-green-100"
          >
            <Check className="w-3 h-3 mr-1" />
            Nutzen
          </Button>
        </div>
      )}
    </div>
  );
}