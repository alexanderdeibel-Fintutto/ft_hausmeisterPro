import React from 'react';
import { Code } from 'lucide-react';
import APIKeyManager from '@/components/api/APIKeyManager';
import EndpointMonitor from '@/components/api/EndpointMonitor';
import WebhookManager from '@/components/api/WebhookManager';

export default function APIManagementHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Code className="w-8 h-8 text-purple-600" />
          API Management
        </h1>
        <p className="text-gray-600 mt-1">API Keys, Endpoint Monitoring & Webhook Management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <APIKeyManager />
        <EndpointMonitor />
        <WebhookManager />
      </div>
    </div>
  );
}