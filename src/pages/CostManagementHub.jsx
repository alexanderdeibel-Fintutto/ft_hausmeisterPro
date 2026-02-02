import React from 'react';
import { PiggyBank } from 'lucide-react';
import CostBreakdown from '@/components/cost/CostBreakdown';
import BudgetAlerts from '@/components/cost/BudgetAlerts';
import CostOptimization from '@/components/cost/CostOptimization';

export default function CostManagementHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <PiggyBank className="w-8 h-8 text-green-600" />
          Cost Management
        </h1>
        <p className="text-gray-600 mt-1">Cost Breakdown, Budget Alerts & Optimization Recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <CostBreakdown />
        <BudgetAlerts />
        <CostOptimization />
      </div>
    </div>
  );
}