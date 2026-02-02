import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, Eye, Loader2 } from 'lucide-react';
import { useAccess } from '@/components/hooks/useAccess';

export default function AccessIndicator({ showRole = true, showType = true, className = "" }) {
  const { hasAccess, role, accessType, loading } = useAccess();

  if (loading) {
    return <Loader2 className="w-4 h-4 animate-spin text-gray-400" />;
  }

  if (!hasAccess) {
    return null;
  }

  const roleConfig = {
    owner: { label: 'Owner', icon: Shield, color: 'bg-purple-100 text-purple-700 border-purple-200' },
    admin: { label: 'Admin', icon: Shield, color: 'bg-red-100 text-red-700 border-red-200' },
    team_member: { label: 'Team', icon: Users, color: 'bg-green-100 text-green-700 border-green-200' },
    customer_viewer: { label: 'Kunde', icon: Eye, color: 'bg-orange-100 text-orange-700 border-orange-200' }
  };

  const config = roleConfig[role] || roleConfig.team_member;
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showRole && (
        <Badge variant="outline" className={config.color}>
          <Icon className="w-3 h-3 mr-1" />
          {config.label}
        </Badge>
      )}
      {showType && accessType === 'customer_viewer' && (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
          Nur Lesen
        </Badge>
      )}
    </div>
  );
}