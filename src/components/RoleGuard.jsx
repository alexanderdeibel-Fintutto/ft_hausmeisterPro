import React from 'react';
import { AlertCircle } from 'lucide-react';
import useAppAccess from './hooks/useAppAccess';

export default function RoleGuard({ children, requiredRole = 'user', fallback = null }) {
  const { accessType, loading } = useAppAccess();

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Laden...</div>;
  }

  // Map old roles to access types
  const userRole = accessType || 'guest';
  const roleHierarchy = { 
    owner: 5, 
    admin: 4, 
    hausmeister: 3, 
    team_member: 2, 
    customer_viewer: 1,
    guest: 0
  };
  const requiredLevel = roleHierarchy[requiredRole] || 1;
  const userLevel = roleHierarchy[userRole] || 0;

  if (userLevel < requiredLevel) {
    return fallback || (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-6 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Zugriff verweigert</h2>
          <p className="text-gray-600">Du hast keine Berechtigung, diesen Bereich zu sehen.</p>
        </div>
      </div>
    );
  }

  return children;
}