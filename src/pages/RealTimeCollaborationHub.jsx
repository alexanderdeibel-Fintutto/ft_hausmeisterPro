import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users } from 'lucide-react';
import LiveEditing from '../components/collaboration/LiveEditing';
import PresenceIndicators from '../components/collaboration/PresenceIndicators';
import CommentThreads from '../components/collaboration/CommentThreads';

export default function RealTimeCollaborationHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-8 h-8 text-blue-600" />
          Real-Time Collaboration
        </h1>
        <p className="text-gray-600 mt-1">Live Editing, Comments & Presence</p>
      </div>

      <Tabs defaultValue="editing" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="editing">Live Edit</TabsTrigger>
          <TabsTrigger value="presence">Presence</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
        </TabsList>
        <TabsContent value="editing" className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <LiveEditing />
        </TabsContent>
        <TabsContent value="presence" className="mt-4">
          <PresenceIndicators />
        </TabsContent>
        <TabsContent value="comments" className="mt-4">
          <CommentThreads />
        </TabsContent>
      </Tabs>
    </div>
  );
}