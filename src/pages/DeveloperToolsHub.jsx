import React from 'react';
import { Terminal } from 'lucide-react';
import SDKManager from '@/components/developer/SDKManager';
import APIDocumentation from '@/components/developer/APIDocumentation';
import CodeSamples from '@/components/developer/CodeSamples';

export default function DeveloperToolsHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Terminal className="w-8 h-8 text-green-600" />
          Developer Tools
        </h1>
        <p className="text-gray-600 mt-1">SDKs, API Documentation & Code Samples</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SDKManager />
        <APIDocumentation />
        <CodeSamples />
      </div>
    </div>
  );
}