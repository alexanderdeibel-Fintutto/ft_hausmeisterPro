import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap } from 'lucide-react';
import TestingDashboard from '../components/testing/TestingDashboard';

export default function TestingHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Zap className="w-8 h-8 text-purple-600" />
          Testing & QA
        </h1>
        <p className="text-gray-600 mt-1">Quality Assurance Dashboard</p>
      </div>

      <Tabs defaultValue="testing" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="testing">Tests</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>
        <TabsContent value="testing" className="mt-4">
          <TestingDashboard />
        </TabsContent>
        <TabsContent value="monitoring" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-gray-600">System Health & Performance Metrics...</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="logs" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-gray-600">Application Logs & Error Tracking...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}