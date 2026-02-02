import React from 'react';
import { AlertCircle } from 'lucide-react';
import IncidentTracker from '@/components/incident/IncidentTracker';
import RootCauseAnalysis from '@/components/incident/RootCauseAnalysis';
import PostmortemReports from '@/components/incident/PostmortemReports';

export default function IncidentManagementHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <AlertCircle className="w-8 h-8 text-red-600" />
          Incident Management
        </h1>
        <p className="text-gray-600 mt-1">Incident Tracking, Root Cause Analysis & Postmortem Reports</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <IncidentTracker />
        <RootCauseAnalysis />
        <PostmortemReports />
      </div>
    </div>
  );
}