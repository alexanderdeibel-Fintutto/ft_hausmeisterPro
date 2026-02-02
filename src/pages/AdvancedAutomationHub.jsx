import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, Plus, Settings } from 'lucide-react';
import { toast } from 'sonner';
import WorkflowBuilder from '../components/automation/WorkflowBuilder';
import WorkflowTemplates from '../components/automation/WorkflowTemplates';
import WorkflowRuleManager from '../components/automation/WorkflowRuleManager';
import AutomationTriggers from '../components/automation/AutomationTriggers';
import WorkflowAnalytics from '../components/automation/WorkflowAnalytics';

export default function AdvancedAutomationHub() {
  const [workflows, setWorkflows] = useState([
    { id: 1, name: 'Auto Archive', status: 'active', executions: 245, lastRun: '5 min ago' },
    { id: 2, name: 'Send Reports', status: 'active', executions: 89, lastRun: '2 hours ago' },
    { id: 3, name: 'Compliance Check', status: 'inactive', executions: 156, lastRun: '1 day ago' }
  ]);

  const handleCreateWorkflow = () => {
    toast.success('Neuer Workflow erstellt');
  };

  const handleToggleWorkflow = (id) => {
    setWorkflows(workflows.map(w =>
      w.id === id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } : w
    ));
    toast.success('Workflow aktualisiert');
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Zap className="w-8 h-8 text-yellow-600" />
            Advanced Workflows & Automation
          </h1>
          <p className="text-gray-600 mt-1">Intelligente Automatisierung von Dokumenten-Prozessen</p>
        </div>
        <Button onClick={handleCreateWorkflow} className="gap-2">
          <Plus className="w-4 h-4" />
          Neuer Workflow
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="builder" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="builder" className="text-xs">Builder</TabsTrigger>
          <TabsTrigger value="templates" className="text-xs">Templates</TabsTrigger>
          <TabsTrigger value="triggers" className="text-xs">Trigger</TabsTrigger>
          <TabsTrigger value="rules" className="text-xs">Regeln</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs">Analytics</TabsTrigger>
        </TabsList>

        {/* Builder Tab */}
        <TabsContent value="builder" className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
          <div className="lg:col-span-2">
            <WorkflowBuilder />
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Active Workflows</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {workflows.map(wf => (
                <div key={wf.id} className="p-2 bg-gray-50 rounded border">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-gray-900">{wf.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      wf.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {wf.status}
                    </span>
                  </div>
                  <p className="text-gray-600">⚙️ {wf.executions} exec</p>
                  <p className="text-gray-600">Last: {wf.lastRun}</p>
                  <Button
                    onClick={() => handleToggleWorkflow(wf.id)}
                    size="sm"
                    variant="outline"
                    className="w-full mt-1 h-6 text-xs"
                  >
                    {wf.status === 'active' ? 'Deaktivieren' : 'Aktivieren'}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <WorkflowTemplates />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Popular Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs">
              <p>📄 Document Processing (12 templates)</p>
              <p>✅ Approval Workflows (8 templates)</p>
              <p>⚖️ Compliance (6 templates)</p>
              <p>📧 Notifications (9 templates)</p>
              <p>📊 Reports (5 templates)</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Triggers Tab */}
        <TabsContent value="triggers" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <AutomationTriggers />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Available Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs text-gray-600">
              <p>✓ document.created</p>
              <p>✓ document.updated</p>
              <p>✓ document.deleted</p>
              <p>✓ share.created</p>
              <p>✓ share.expired</p>
              <p>✓ access.requested</p>
              <p>✓ compliance.checked</p>
              <p>✓ scheduled (cron)</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rules Tab */}
        <TabsContent value="rules" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <WorkflowRuleManager />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Rule Types</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs text-gray-600">
              <p>✓ Conditional (if/then)</p>
              <p>✓ Time-based (delays)</p>
              <p>✓ Data-based (size, type)</p>
              <p>✓ User-based (roles)</p>
              <p>✓ Custom expressions</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="mt-4">
          <WorkflowAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
}