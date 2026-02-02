import React from 'react';
import { Shield } from 'lucide-react';
import RoleManager from '@/components/rbac/RoleManager';
import TeamCreator from '@/components/rbac/TeamCreator';
import UserRoleAssignment from '@/components/rbac/UserRoleAssignment';

export default function EnterpriseRBACHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-8 h-8 text-indigo-600" />
          Enterprise RBAC
        </h1>
        <p className="text-gray-600 mt-1">Role-Based Access Control, Teams & Permissions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <RoleManager />
        <TeamCreator />
        <UserRoleAssignment />
      </div>
    </div>
  );
}