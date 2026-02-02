import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import WorkflowBuilder from '@/components/automation/WorkflowBuilder';
import WorkflowRuleManager from '@/components/automation/WorkflowRuleManager';
import WorkflowExecution from '@/components/automation/WorkflowExecution';
import AutomationTriggers from '@/components/automation/AutomationTriggers';
import { Zap } from 'lucide-react';

export default function AutomationPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-8 h-8 text-yellow-600" />
            <h1 className="text-3xl font-bold">Automatisierungen</h1>
          </div>
          <p className="text-gray-600">
            Erstellen Sie automatisierte Workflows, um repetitive Aufgaben zu vereinfachen
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="builder" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="builder">Builder</TabsTrigger>
            <TabsTrigger value="rules">Regeln</TabsTrigger>
            <TabsTrigger value="execution">Ausführung</TabsTrigger>
            <TabsTrigger value="triggers">Trigger</TabsTrigger>
          </TabsList>

          <TabsContent value="builder" className="space-y-6">
            <WorkflowBuilder />
          </TabsContent>

          <TabsContent value="rules" className="space-y-6">
            <WorkflowRuleManager />
          </TabsContent>

          <TabsContent value="execution" className="space-y-6">
            <WorkflowExecution />
          </TabsContent>

          <TabsContent value="triggers" className="space-y-6">
            <AutomationTriggers />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}