import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Lightbulb } from 'lucide-react';
import AIInsightsEngine from '../components/ai/AIInsightsEngine';
import PredictiveDocumentRouting from '../components/ai/PredictiveDocumentRouting';

export default function AIIntelligenceCenter() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Lightbulb className="w-8 h-8 text-yellow-600" />
          AI Intelligence Center
        </h1>
        <p className="text-gray-600 mt-1">Automatische Insights & Vorhersagen</p>
      </div>

      <Tabs defaultValue="insights" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="routing">Routing</TabsTrigger>
        </TabsList>
        <TabsContent value="insights" className="mt-4">
          <AIInsightsEngine />
        </TabsContent>
        <TabsContent value="routing" className="mt-4">
          <PredictiveDocumentRouting />
        </TabsContent>
      </Tabs>
    </div>
  );
}