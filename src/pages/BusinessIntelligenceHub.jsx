import React from 'react';
import { BarChart3 } from 'lucide-react';
import RevenueAnalytics from '@/components/analytics/RevenueAnalytics';
import UserGrowthChart from '@/components/analytics/UserGrowthChart';
import ResourceMonitor from '@/components/monitoring/ResourceMonitor';

export default function BusinessIntelligenceHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          Business Intelligence
        </h1>
        <p className="text-gray-600 mt-1">Revenue Analytics, User Growth & System Monitoring</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RevenueAnalytics />
        <UserGrowthChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ResourceMonitor />
      </div>
    </div>
  );
}