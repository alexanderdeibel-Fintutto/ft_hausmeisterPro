import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2 } from 'lucide-react';
import MultiTenantManager from '../components/saas/MultiTenantManager';
import UsageMetricsTracker from '../components/saas/UsageMetricsTracker';

export default function MultiTenantAdminDashboard() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Building2 className="w-8 h-8 text-purple-600" />
          Multi-Tenant Management
        </h1>
        <p className="text-gray-600 mt-1">SaaS Admin Panel & Tenant Control</p>
      </div>

      <Tabs defaultValue="tenants" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="tenants">Tenants</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
        </TabsList>
        <TabsContent value="tenants" className="mt-4">
          <MultiTenantManager />
        </TabsContent>
        <TabsContent value="usage" className="mt-4">
          <UsageMetricsTracker />
        </TabsContent>
      </Tabs>
    </div>
  );
}