import React from 'react';
import { Card } from '@/components/ui/card';
import { Building2, Users, DollarSign, AlertCircle } from 'lucide-react';

export default function PropertyStatsCards({ units, leases, costs }) {
  const totalUnits = units.length;
  const occupiedUnits = leases.filter(l => {
    const today = new Date();
    const startDate = new Date(l.start_date);
    const endDate = new Date(l.end_date);
    return startDate <= today && today <= endDate;
  }).length;

  const occupancyRate = totalUnits > 0 ? ((occupiedUnits / totalUnits) * 100).toFixed(1) : 0;
  const totalRent = leases.reduce((sum, l) => sum + (l.monthly_rent || 0), 0);
  const totalMaintenanceCosts = costs.reduce((sum, c) => sum + (c.total_cost || 0), 0);

  const stats = [
    {
      title: 'Objekte gesamt',
      value: totalUnits,
      icon: Building2,
      color: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Auslastung',
      value: `${occupancyRate}%`,
      icon: Users,
      color: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Gesamtmiete',
      value: `€${totalRent.toLocaleString('de-DE')}`,
      icon: DollarSign,
      color: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      title: 'Instandhaltung',
      value: `€${totalMaintenanceCosts.toLocaleString('de-DE')}`,
      icon: AlertCircle,
      color: 'bg-red-50',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card key={idx} className={`${stat.color} border-0 p-6`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stat.value}</p>
              </div>
              <Icon className={`w-8 h-8 ${stat.iconColor}`} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}