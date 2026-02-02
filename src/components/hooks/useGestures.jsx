import { useEffect, useRef, useState } from 'react';

export function useGestures({
  onSwipeLeft = null,
  onSwipeRight = null,
  onSwipeUp = null,
  onSwipeDown = null,
  onLongPress = null,
  onTap = null,
  longPressDuration = 500
}) {
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 });
  const longPressTimerRef = useRef(null);
  const [isLongPressing, setIsLongPressing] = useState(false);

  useEffect(() => {
    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      };

      if (onLongPress) {
        longPressTimerRef.current = setTimeout(() => {
          setIsLongPressing(true);
          onLongPress();
        }, longPressDuration);
      }
    };

    const handleTouchEnd = (e) => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }

      if (isLongPressing) {
        setIsLongPressing(false);
        return;
      }

      const touch = e.changedTouches[0];
      const diffX = touch.clientX - touchStartRef.current.x;
      const diffY = touch.clientY - touchStartRef.current.y;
      const diffTime = Date.now() - touchStartRef.current.time;
      const minDistance = 50;

      if (diffTime < 500) { // Tap threshold
        if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10 && onTap) {
          onTap();
        }

        // Swipe detection
        if (Math.abs(diffX) > minDistance && Math.abs(diffY) < minDistance) {
          if (diffX > 0 && onSwipeRight) onSwipeRight();
          if (diffX < 0 && onSwipeLeft) onSwipeLeft();
        }

        if (Math.abs(diffY) > minDistance && Math.abs(diffX) < minDistance) {
          if (diffY > 0 && onSwipeDown) onSwipeDown();
          if (diffY < 0 && onSwipeUp) onSwipeUp();
        }
      }
    };

    const handleTouchCancel = () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      setIsLongPressing(false);
    };

    document.addEventListener('touchstart', handleTouchStart, false);
    document.addEventListener('touchend', handleTouchEnd, false);
    document.addEventListener('touchcancel', handleTouchCancel, false);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('touchcancel', handleTouchCancel);
    };
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onLongPress, onTap, longPressDuration, isLongPressing]);

  return { isLongPressing };
}