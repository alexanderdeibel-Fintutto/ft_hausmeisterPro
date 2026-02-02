import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain } from 'lucide-react';
import AIMultiLLMChat from '@/components/ai/AIMultiLLMChat';
import RAGInterface from '@/components/ai/RAGInterface';
import ModelComparison from '@/components/ai/ModelComparison';
import TokenUsageAnalytics from '@/components/ai/TokenUsageAnalytics';

export default function AIIntegrationHub37() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Brain className="w-8 h-8 text-purple-600" />
          Wave 37: Advanced AI Integration
        </h1>
        <p className="text-gray-600 mt-1">Multi-LLM, RAG, Embeddings & Semantic Search</p>
      </div>

      <Tabs defaultValue="llm" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="llm">Multi-LLM Chat</TabsTrigger>
          <TabsTrigger value="rag">RAG Pipeline</TabsTrigger>
        </TabsList>
        <TabsContent value="llm" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <AIMultiLLMChat />
            </div>
            <div className="space-y-4">
              <ModelComparison />
              <TokenUsageAnalytics />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="rag" className="mt-4">
          <RAGInterface />
        </TabsContent>
      </Tabs>
    </div>
  );
}