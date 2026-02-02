import React from 'react';
import { GitBranch } from 'lucide-react';
import BuildStatus from '@/components/deployment/BuildStatus';
import DeploymentPipeline from '@/components/deployment/DeploymentPipeline';
import ReleaseManager from '@/components/deployment/ReleaseManager';

export default function DeploymentPipelineHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <GitBranch className="w-8 h-8 text-indigo-600" />
          Deployment Pipeline
        </h1>
        <p className="text-gray-600 mt-1">CI/CD Status, Build Monitoring & Release Management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <BuildStatus />
        <DeploymentPipeline />
        <ReleaseManager />
      </div>
    </div>
  );
}