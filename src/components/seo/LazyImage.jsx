import React, { useState, useRef, useEffect } from 'react';

export default function LazyImage({ src, alt, className = '', placeholder = 'bg-gray-200' }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && imgRef.current) {
        imgRef.current.src = src;
        imgRef.current.onload = () => setIsLoaded(true);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '50px' });

    if (imgRef.current) observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [src]);

  return (
    <img
      ref={imgRef}
      alt={alt}
      className={`${className} transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-50'} ${!isLoaded ? placeholder : ''}`}
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E"
    />
  );
}