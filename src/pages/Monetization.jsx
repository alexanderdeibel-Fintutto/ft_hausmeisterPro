import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp } from 'lucide-react';
import DocumentMarketplace from '../components/marketplace/DocumentMarketplace';
import RevenueAnalytics from '../components/monetization/RevenueAnalytics';
import TemplateStore from '../components/monetization/TemplateStore';
import UsageBasedBilling from '../components/monetization/UsageBasedBilling';
import PartnerIntegration from '../components/monetization/PartnerIntegration';

export default function Monetization() {
  const [totalRevenue] = useState(34200);
  const [monthlyGrowth] = useState(18);

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="w-8 h-8 text-green-600" />
            Monetization Hub
          </h1>
          <p className="text-gray-600 mt-1">Verkauf, Abos, API-Nutzung & Partnerschaften</p>
        </div>
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="pt-4">
            <p className="text-xs text-gray-600">Gesamt Umsatz</p>
            <p className="text-2xl font-bold text-green-700">${totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-green-600 mt-1">+{monthlyGrowth}% MoM</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="marketplace" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="marketplace" className="text-xs">Marktplatz</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs">Umsatz</TabsTrigger>
          <TabsTrigger value="templates" className="text-xs">Templates</TabsTrigger>
          <TabsTrigger value="billing" className="text-xs">Nutzung</TabsTrigger>
          <TabsTrigger value="partners" className="text-xs">Partner</TabsTrigger>
        </TabsList>

        <TabsContent value="marketplace">
          <DocumentMarketplace />
        </TabsContent>

        <TabsContent value="analytics">
          <RevenueAnalytics />
        </TabsContent>

        <TabsContent value="templates">
          <TemplateStore />
        </TabsContent>

        <TabsContent value="billing">
          <UsageBasedBilling />
        </TabsContent>

        <TabsContent value="partners">
          <PartnerIntegration />
        </TabsContent>
      </Tabs>
    </div>
  );
}