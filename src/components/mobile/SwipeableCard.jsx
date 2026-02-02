import React, { useState } from 'react';
import { useGestures } from '@/components/hooks/useGestures';
import { cn } from '@/lib/utils';

/**
 * Swipeable Card mit Aktions-Buttons
 */
export default function SwipeableCard({ 
  children, 
  actions = [],
  onActionClick = null
}) {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useGestures({
    onSwipeLeft: () => {
      setIsAnimating(true);
      setSwipeOffset(-100);
      setTimeout(() => setIsAnimating(false), 300);
    },
    onSwipeRight: () => {
      setIsAnimating(true);
      setSwipeOffset(0);
      setTimeout(() => setIsAnimating(false), 300);
    }
  });

  return (
    <div className="overflow-hidden rounded-lg bg-white border border-gray-200">
      <div className="relative">
        {/* Action Buttons */}
        {swipeOffset < 0 && (
          <div className="absolute right-0 top-0 h-full flex divide-x divide-red-300">
            {actions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (onActionClick) onActionClick(action.id);
                  setSwipeOffset(0);
                }}
                className={cn(
                  'flex-1 px-4 py-3 flex items-center justify-center min-w-[70px]',
                  action.color || 'bg-red-600 text-white'
                )}
              >
                {action.icon && <action.icon className="w-5 h-5" />}
              </button>
            ))}
          </div>
        )}

        {/* Main Content */}
        <div
          className={cn(
            'transition-transform',
            isAnimating && 'duration-300 ease-out'
          )}
          style={{
            transform: `translateX(${swipeOffset}px)`,
            transitionProperty: isAnimating ? 'transform' : 'none'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}