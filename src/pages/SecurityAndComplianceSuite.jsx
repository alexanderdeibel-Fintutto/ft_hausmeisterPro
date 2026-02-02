import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield } from 'lucide-react';
import AdvancedThreatDetection from '../components/security/AdvancedThreatDetection';
import ZeroTrustArchitecture from '../components/security/ZeroTrustArchitecture';

export default function SecurityAndComplianceSuite() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-8 h-8 text-blue-600" />
          Security & Compliance Suite
        </h1>
        <p className="text-gray-600 mt-1">Threat Detection, Zero-Trust & Compliance</p>
      </div>

      <Tabs defaultValue="threats" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="threats">Threat Detection</TabsTrigger>
          <TabsTrigger value="zerotrust">Zero-Trust</TabsTrigger>
        </TabsList>
        <TabsContent value="threats" className="mt-4">
          <AdvancedThreatDetection />
        </TabsContent>
        <TabsContent value="zerotrust" className="mt-4">
          <ZeroTrustArchitecture />
        </TabsContent>
      </Tabs>
    </div>
  );
}