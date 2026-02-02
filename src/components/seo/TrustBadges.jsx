import React from 'react';
import { Shield, Globe, Zap, Lock } from 'lucide-react';

export default function TrustBadges() {
  const badges = [
    {
      icon: <Lock className="w-6 h-6" />,
      title: 'SSL verschlüsselt',
      subtitle: 'Sichere Datenübertragung'
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: 'Made in Germany',
      subtitle: 'DSGVO-konform'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Enterprise-ready',
      subtitle: 'Für Teams & Verwaltungen'
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Echtzeit-Sync',
      subtitle: 'Immer aktuell & offline'
    }
  ];

  return (
    <div className="bg-slate-50 border-y border-slate-200 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((badge, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="text-blue-600">{badge.icon}</div>
              <div>
                <div className="font-semibold text-sm text-gray-900">{badge.title}</div>
                <div className="text-xs text-gray-600">{badge.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}