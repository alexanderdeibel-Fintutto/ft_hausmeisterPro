/**
 * Image optimization utilities
 */

export const optimizeImageUrl = (url, options = {}) => {
  const {
    width = null,
    height = null,
    quality = 80,
    format = 'webp'
  } = options;

  if (!url) return null;

  // For external URLs, use imgix or similar service
  if (url.startsWith('http')) {
    const params = new URLSearchParams({
      q: quality,
      fm: format,
      ...(width && { w: width }),
      ...(height && { h: height })
    });
    return `${url}?${params.toString()}`;
  }

  return url;
};

/**
 * Generate responsive image srcSet
 */
export const generateSrcSet = (url, widths = [320, 640, 1024]) => {
  return widths
    .map(w => `${optimizeImageUrl(url, { width: w })} ${w}w`)
    .join(', ');
};

/**
 * Calculate optimal image dimensions
 */
export const getOptimalImageDimensions = (containerWidth, aspectRatio = 16 / 9) => {
  return {
    width: Math.min(containerWidth, 1024),
    height: Math.ceil(Math.min(containerWidth, 1024) / aspectRatio)
  };
};

/**
 * Image preloading
 */
export const preloadImages = (urls = []) => {
  if (typeof window === 'undefined') return;

  urls.forEach(url => {
    const img = new Image();
    img.src = url;
  });
};

/**
 * React component for optimized images
 */
import React from 'react';

export const OptimizedImage = React.forwardRef(({
  src,
  alt,
  width,
  height,
  quality = 80,
  className = '',
  ...props
}, ref) => {
  const [isLoaded, setIsLoaded] = React.useState(false);

  const optimizedSrc = optimizeImageUrl(src, { width, height, quality });
  const srcSet = generateSrcSet(src, [320, 640, 1024]);

  return (
    <img
      ref={ref}
      src={optimizedSrc}
      srcSet={srcSet}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      onLoad={() => setIsLoaded(true)}
      className={`${className} ${!isLoaded ? 'blur-sm' : 'blur-0'} transition-all duration-300`}
      {...props}
    />
  );
});

OptimizedImage.displayName = 'OptimizedImage';