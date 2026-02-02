/**
 * Performance monitoring utilities
 */

export class PerformanceMonitor {
  static measureFunctionPerformance(fn, label = 'Function') {
    return async (...args) => {
      const start = performance.now();
      try {
        const result = await fn(...args);
        const duration = performance.now() - start;
        
        if (duration > 1000) {
          console.warn(`⚠️ ${label} took ${duration.toFixed(2)}ms`);
        } else {
          console.log(`✓ ${label} completed in ${duration.toFixed(2)}ms`);
        }
        
        return result;
      } catch (error) {
        const duration = performance.now() - start;
        console.error(`✗ ${label} failed after ${duration.toFixed(2)}ms:`, error);
        throw error;
      }
    };
  }

  static measureRenderTime(componentName) {
    const startMark = `${componentName}-start`;
    const endMark = `${componentName}-end`;
    
    return {
      start: () => performance.mark(startMark),
      end: () => {
        performance.mark(endMark);
        performance.measure(componentName, startMark, endMark);
        const measure = performance.getEntriesByName(componentName)[0];
        console.log(`📊 ${componentName} render time: ${measure.duration.toFixed(2)}ms`);
      }
    };
  }

  static getMetrics() {
    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');
    
    return {
      // Core Web Vitals approximations
      ttfb: navigation?.responseStart - navigation?.fetchStart,
      fcp: paint?.find(p => p.name === 'first-contentful-paint')?.startTime,
      domReady: navigation?.domContentLoadedEventEnd - navigation?.fetchStart,
      pageLoad: navigation?.loadEventEnd - navigation?.fetchStart,
      // Resource metrics
      resourceCount: performance.getEntriesByType('resource').length,
      totalSize: performance.getEntriesByType('resource').reduce((sum, r) => sum + (r.transferSize || 0), 0)
    };
  }

  static logMetrics() {
    const metrics = this.getMetrics();
    console.table(metrics);
  }
}

/**
 * React hook for performance monitoring
 */
export function usePerformanceMonitor(componentName) {
  React.useEffect(() => {
    const monitor = PerformanceMonitor.measureRenderTime(componentName);
    monitor.start();
    
    return () => monitor.end();
  }, [componentName]);
}