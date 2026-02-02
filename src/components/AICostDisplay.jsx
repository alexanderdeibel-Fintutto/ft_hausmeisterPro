import React from 'react';
import { TrendingDown } from 'lucide-react';

export function AICostDisplay({ cost, savings, savingsPercent }) {
  if (!cost) return null;

  return (
    <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted rounded flex items-center justify-between">
      <span>Diese Anfrage: €{cost.toFixed(4)}</span>
      {savings > 0 && (
        <span className="text-green-600 flex items-center gap-1">
          <TrendingDown className="w-3 h-3" />
          €{savings.toFixed(4)} gespart ({savingsPercent}%)
        </span>
      )}
    </div>
  );
}