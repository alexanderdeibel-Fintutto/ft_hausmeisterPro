import React from 'react';
import { Globe } from 'lucide-react';
import GlobalInfrastructureDashboard from '@/components/scaling/GlobalInfrastructureDashboard';
import PerformanceMetrics from '@/components/scaling/PerformanceMetrics';

export default function GlobalScalingHub40() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Globe className="w-8 h-8 text-green-600" />
          Wave 40: Global Scaling
        </h1>
        <p className="text-gray-600 mt-1">CDN, Multi-Region, Disaster Recovery & Load Balancing</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <GlobalInfrastructureDashboard />
        </div>
        <div>
          <PerformanceMetrics />
        </div>
      </div>
    </div>
  );
}