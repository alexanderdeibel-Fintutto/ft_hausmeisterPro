import React from 'react';
import { Plug } from 'lucide-react';
import IntegrationCatalog from '@/components/integrations/IntegrationCatalog';
import ConnectionHealth from '@/components/integrations/ConnectionHealth';
import DataFlowMap from '@/components/integrations/DataFlowMap';

export default function IntegrationManagementHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Plug className="w-8 h-8 text-orange-600" />
          Integration Management
        </h1>
        <p className="text-gray-600 mt-1">Integration Catalog, Connection Health & Data Flow Mapping</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <IntegrationCatalog />
        <ConnectionHealth />
        <DataFlowMap />
      </div>
    </div>
  );
}