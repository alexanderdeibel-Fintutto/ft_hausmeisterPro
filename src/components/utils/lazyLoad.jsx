import React, { lazy, Suspense } from 'react';

/**
 * Create a lazy-loaded component with fallback
 */
export const createLazyComponent = (importFn, fallback = null) => {
  const Component = lazy(importFn);

  return (props) => (
    <Suspense fallback={fallback || <LoadingFallback />}>
      <Component {...props} />
    </Suspense>
  );
};

/**
 * Default loading fallback
 */
export const LoadingFallback = () => (
  <div className="p-6 text-center">
    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
    <p className="text-sm text-gray-500 mt-2">Wird geladen...</p>
  </div>
);

/**
 * Skeleton fallback for cards
 */
export const SkeletonCard = () => (
  <div className="p-4 space-y-3 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4" />
    <div className="h-4 bg-gray-200 rounded" />
    <div className="h-4 bg-gray-200 rounded w-5/6" />
  </div>
);

/**
 * Intersection Observer based lazy loading for images
 */
export const LazyImage = ({ src, alt, className = '' }) => {
  const [imageSrc, setImageSrc] = React.useState(null);
  const imgRef = React.useRef();

  React.useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setImageSrc(src);
          observer.unobserve(entry.target);
        }
      });
    });

    if (imgRef.current) observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [src]);

  return (
    <img
      ref={imgRef}
      src={imageSrc}
      alt={alt}
      className={className}
      loading="lazy"
    />
  );
};

/**
 * Code splitting utility
 */
export const importComponent = (path) => {
  return lazy(() =>
    import(path).catch(() => ({
      default: () => <div className="p-4 text-red-500">Failed to load component</div>
    }))
  );
};