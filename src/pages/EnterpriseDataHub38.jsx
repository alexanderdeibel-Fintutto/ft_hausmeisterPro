import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Database } from 'lucide-react';
import ETLPipelineBuilder from '@/components/data/ETLPipelineBuilder';
import DataPipelineMonitor from '@/components/data/DataPipelineMonitor';

export default function EnterpriseDataHub38() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Database className="w-8 h-8 text-blue-600" />
          Wave 38: Enterprise Data Management
        </h1>
        <p className="text-gray-600 mt-1">ETL Pipelines, Data Integration & Orchestration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ETLPipelineBuilder />
        </div>
        <div>
          <DataPipelineMonitor />
        </div>
      </div>
    </div>
  );
}