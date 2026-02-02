import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap } from 'lucide-react';
import SalesforceIntegration from '../components/integrations/SalesforceIntegration';
import HubSpotIntegration from '../components/integrations/HubSpotIntegration';
import ServiceNowIntegration from '../components/integrations/ServiceNowIntegration';

export default function EnterpriseIntegrationHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Zap className="w-8 h-8" />
          Enterprise Integrations
        </h1>
        <p className="text-gray-600 mt-1">Verbinden Sie Ihre Business-Tools</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SalesforceIntegration />
        <HubSpotIntegration />
        <ServiceNowIntegration />
      </div>
    </div>
  );
}