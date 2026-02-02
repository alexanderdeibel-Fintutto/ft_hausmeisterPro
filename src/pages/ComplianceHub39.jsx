import React from 'react';
import { Shield } from 'lucide-react';
import ComplianceFrameworkAuditor from '@/components/compliance/ComplianceFrameworkAuditor';
import CertificationTracker from '@/components/compliance/CertificationTracker';

export default function ComplianceHub39() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-8 h-8 text-red-600" />
          Wave 39: Advanced Compliance
        </h1>
        <p className="text-gray-600 mt-1">HIPAA, ISO27001, SOC2 Audits & Certification</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ComplianceFrameworkAuditor />
        </div>
        <div>
          <CertificationTracker />
        </div>
      </div>
    </div>
  );
}