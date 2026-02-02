import React, { useRef, useState } from 'react';
import { CheckCircle, Eye } from 'lucide-react';

export default function TaskSwipeActions({ children, onComplete, onViewDetails }) {
    const [offset, setOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const startX = useRef(0);
    const currentX = useRef(0);

    const handleTouchStart = (e) => {
        startX.current = e.touches[0].clientX;
        setIsDragging(true);
    };

    const handleTouchMove = (e) => {
        if (!isDragging) return;
        currentX.current = e.touches[0].clientX;
        const diff = currentX.current - startX.current;
        
        // Limit swipe distance
        if (diff < 0 && diff > -150) {
            setOffset(diff);
        }
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
        
        if (offset < -100) {
            // Swiped far enough - trigger complete
            onComplete();
        } else if (offset < -50) {
            // Partial swipe - show details
            onViewDetails();
        }
        
        // Reset
        setOffset(0);
    };

    return (
        <div className="relative overflow-hidden">
            {/* Action Buttons Behind */}
            <div className="absolute right-0 top-0 bottom-0 flex items-center gap-2 pr-4">
                <button
                    onClick={onViewDetails}
                    className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white"
                >
                    <Eye className="w-5 h-5" />
                </button>
                <button
                    onClick={onComplete}
                    className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white"
                >
                    <CheckCircle className="w-5 h-5" />
                </button>
            </div>

            {/* Swipeable Content */}
            <div
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                style={{
                    transform: `translateX(${offset}px)`,
                    transition: isDragging ? 'none' : 'transform 0.3s ease'
                }}
                className="relative bg-white"
            >
                {children}
            </div>
        </div>
    );
}