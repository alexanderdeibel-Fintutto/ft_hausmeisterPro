import React from 'react';
import { ShieldCheck } from 'lucide-react';
import AuditLogger from '@/components/security/AuditLogger';
import RateLimitMonitor from '@/components/security/RateLimitMonitor';
import VulnerabilityScanner from '@/components/security/VulnerabilityScanner';
import AlertDashboard from '@/components/monitoring/AlertDashboard';
import BackupManager from '@/components/backup/BackupManager';

export default function EnterpriseSecurityHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck className="w-8 h-8 text-red-600" />
          Enterprise Security
        </h1>
        <p className="text-gray-600 mt-1">Audit Logs, Rate Limiting, Security Scanning & Monitoring</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AuditLogger />
        <RateLimitMonitor />
        <VulnerabilityScanner />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertDashboard />
        <BackupManager />
      </div>
    </div>
  );
}