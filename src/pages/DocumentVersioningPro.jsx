import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { GitBranch } from 'lucide-react';
import DiffViewer from '../components/versioning/DiffViewer';
import RollbackUI from '../components/versioning/RollbackUI';

export default function DocumentVersioningPro() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <GitBranch className="w-8 h-8 text-purple-600" />
          Document Versioning Pro
        </h1>
        <p className="text-gray-600 mt-1">Branching, Diff Viewer & Rollback</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DiffViewer />
        <RollbackUI />
      </div>
    </div>
  );
}