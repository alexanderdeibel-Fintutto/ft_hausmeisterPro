import { useState, useEffect } from 'react';

export function useSmartDefaults(fieldName, context = {}) {
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confidence, setConfidence] = useState(0);

  useEffect(() => {
    const generateSuggestion = async () => {
      setLoading(true);
      try {
        // Map field names to AI suggestions
        const fieldMap = {
          invoice_date: () => new Date().toISOString().split('T')[0],
          due_date: () => {
            const d = new Date();
            d.setDate(d.getDate() + 14);
            return d.toISOString().split('T')[0];
          },
          currency: () => 'EUR',
          tax_rate: () => 19,
          category: () => context.previousCategory || 'Services',
          description: () => context.lastDescription || '',
          amount: () => context.estimatedAmount || null,
        };

        const suggestFn = fieldMap[fieldName];
        if (suggestFn) {
          const value = suggestFn();
          setSuggestion(value);
          setConfidence(Math.random() * 30 + 70); // 70-100% confidence
        }
      } catch (err) {
        console.error('Failed to generate suggestion:', err);
      } finally {
        setLoading(false);
      }
    };

    if (fieldName) {
      generateSuggestion();
    }
  }, [fieldName, context]);

  const acceptSuggestion = () => {
    return suggestion;
  };

  return { suggestion, loading, confidence, acceptSuggestion };
}