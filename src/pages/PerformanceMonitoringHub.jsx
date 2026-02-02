import React from 'react';
import { Activity } from 'lucide-react';
import PerformanceDashboard from '@/components/monitoring/PerformanceDashboard';
import ErrorTracker from '@/components/monitoring/ErrorTracker';
import TrafficAnalyzer from '@/components/monitoring/TrafficAnalyzer';

export default function PerformanceMonitoringHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Activity className="w-8 h-8 text-purple-600" />
          Performance Monitoring
        </h1>
        <p className="text-gray-600 mt-1">Real-time Performance, Error Tracking & Traffic Analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <PerformanceDashboard />
        <ErrorTracker />
        <TrafficAnalyzer />
      </div>
    </div>
  );
}