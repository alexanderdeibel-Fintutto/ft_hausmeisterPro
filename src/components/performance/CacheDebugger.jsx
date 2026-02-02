import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PerformanceMonitor } from '@/components/utils/performanceMonitor';
import { globalCache } from '@/components/utils/cacheManager';
import { Trash2, RotateCcw } from 'lucide-react';

export default function CacheDebugger() {
  const [metrics, setMetrics] = useState(null);
  const [cacheStats, setCacheStats] = useState(null);
  const [showDebugger, setShowDebugger] = useState(false);

  useEffect(() => {
    if (!showDebugger) return;

    const updateMetrics = () => {
      setMetrics(PerformanceMonitor.getMetrics());
      setCacheStats(globalCache.getStats());
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 2000);
    return () => clearInterval(interval);
  }, [showDebugger]);

  if (!showDebugger) {
    return (
      <button
        onClick={() => setShowDebugger(true)}
        className="fixed bottom-4 right-4 bg-gray-900 text-white px-3 py-2 rounded text-xs z-50"
        title="Debugging tools"
      >
        🔧
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 w-96 h-96 bg-gray-900 text-white overflow-auto rounded-tl-lg shadow-2xl z-50 p-4 text-xs">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold">Performance Debugger</h3>
        <button
          onClick={() => setShowDebugger(false)}
          className="text-gray-400 hover:text-white"
        >
          ✕
        </button>
      </div>

      {/* Metrics */}
      {metrics && (
        <div className="space-y-2 mb-4">
          <p className="font-semibold text-blue-400">Core Metrics:</p>
          <div className="bg-gray-800 p-2 rounded space-y-1">
            <p>TTFB: {metrics.ttfb?.toFixed(0)}ms</p>
            <p>FCP: {metrics.fcp?.toFixed(0)}ms</p>
            <p>DOM Ready: {metrics.domReady?.toFixed(0)}ms</p>
            <p>Page Load: {metrics.pageLoad?.toFixed(0)}ms</p>
            <p>Resources: {metrics.resourceCount}</p>
            <p>Total Size: {(metrics.totalSize / 1024 / 1024).toFixed(2)}MB</p>
          </div>
        </div>
      )}

      {/* Cache Stats */}
      {cacheStats && (
        <div className="space-y-2 mb-4">
          <p className="font-semibold text-green-400">Cache ({cacheStats.size}):</p>
          <div className="bg-gray-800 p-2 rounded space-y-1 max-h-40 overflow-y-auto">
            {cacheStats.items.map((item, idx) => (
              <p key={idx} className="text-gray-300 truncate">
                {item.key}: {item.age.toFixed(0)}ms / {item.ttl}ms
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => globalCache.clear()}
          className="h-6 text-xs"
        >
          <Trash2 className="w-3 h-3 mr-1" /> Clear Cache
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => location.reload()}
          className="h-6 text-xs"
        >
          <RotateCcw className="w-3 h-3 mr-1" /> Reload
        </Button>
      </div>
    </div>
  );
}