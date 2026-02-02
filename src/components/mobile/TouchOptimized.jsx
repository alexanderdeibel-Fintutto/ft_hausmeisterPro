import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Touch-optimierte Komponente mit mindestens 44x44px Touchfläche
 */
export default function TouchOptimized({ 
  children, 
  onClick = null,
  onLongPress = null,
  className = '',
  size = 'md',
  variant = 'default'
}) {
  const sizeClasses = {
    sm: 'p-2 min-h-[40px] min-w-[40px]',
    md: 'p-3 min-h-[44px] min-w-[44px]',
    lg: 'p-4 min-h-[48px] min-w-[48px]',
    xl: 'p-5 min-h-[56px] min-w-[56px]'
  };

  const variantClasses = {
    default: 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-50',
    active: 'bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700',
    destructive: 'bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700',
  };

  return (
    <button
      onClick={onClick}
      onLongPress={onLongPress}
      className={cn(
        'rounded-lg active:scale-95 transition-all duration-150 ease-out',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

/**
 * Touch-optimiertes Grid Layout
 */
export function TouchGrid({ children, columns = 2, gap = 3 }) {
  return (
    <div className={`grid grid-cols-${columns} gap-${gap}`}>
      {children}
    </div>
  );
}

/**
 * Touch-optimierte Liste
 */
export function TouchList({ items = [], renderItem = null, spacing = 'compact' }) {
  const spacingClass = spacing === 'compact' ? 'py-2' : 'py-3';

  return (
    <div className="space-y-0">
      {items.map((item, idx) => (
        <button
          key={idx}
          className={cn(
            'w-full text-left px-4 py-3 min-h-[44px] flex items-center justify-between',
            'bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800',
            'active:bg-gray-50 dark:active:bg-gray-800 transition-colors'
          )}
        >
          {renderItem ? renderItem(item) : item}
        </button>
      ))}
    </div>
  );
}