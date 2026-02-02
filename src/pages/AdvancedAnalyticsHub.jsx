import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3 } from 'lucide-react';
import AdvancedReportBuilder from '../components/analytics/AdvancedReportBuilder';
import ComplianceReportingDashboard from '../components/analytics/ComplianceReportingDashboard';

export default function AdvancedAnalyticsHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-green-600" />
          Advanced Analytics & Reporting
        </h1>
        <p className="text-gray-600 mt-1">Reports, Compliance & Business Intelligence</p>
      </div>

      <Tabs defaultValue="reports" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>
        <TabsContent value="reports" className="mt-4">
          <AdvancedReportBuilder />
        </TabsContent>
        <TabsContent value="compliance" className="mt-4">
          <ComplianceReportingDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}