import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare } from 'lucide-react';
import ActivityStream from '@/components/team/ActivityStream';
import MentionSystem from '@/components/team/MentionSystem';

export default function TeamCollaboration2Hub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <MessageSquare className="w-8 h-8 text-green-600" />
          Team Collaboration 2.0
        </h1>
        <p className="text-gray-600 mt-1">Activity Feed, @ Mentions & Workflows</p>
      </div>

      <Tabs defaultValue="activity" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="mentions">Mentions</TabsTrigger>
        </TabsList>
        <TabsContent value="activity" className="mt-4">
          <ActivityStream />
        </TabsContent>
        <TabsContent value="mentions" className="mt-4">
          <MentionSystem />
        </TabsContent>
      </Tabs>
    </div>
  );
}