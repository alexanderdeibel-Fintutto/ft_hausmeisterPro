import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import PropertyFilters from '../components/analytics/PropertyFilters.jsx';
import PropertyOccupancyChart from '../components/analytics/PropertyOccupancyChart.jsx';
import RentDevelopmentChart from '../components/analytics/RentDevelopmentChart.jsx';
import MaintenanceCostChart from '../components/analytics/MaintenanceCostChart.jsx';
import PropertyStatsCards from '../components/analytics/PropertyStatsCards.jsx';
import { Building, TrendingUp, Wrench } from 'lucide-react';

export default function PropertyAnalyticsDashboard() {
  const [filters, setFilters] = useState({
    buildingId: null,
    unitType: null,
    startDate: null,
    endDate: null,
  });

  // Fetch buildings
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: () => base44.entities.Building.list(),
  });

  // Fetch units
  const { data: units = [] } = useQuery({
    queryKey: ['units'],
    queryFn: () => base44.entities.Unit.list(),
  });

  // Fetch lease agreements
  const { data: leases = [] } = useQuery({
    queryKey: ['leases'],
    queryFn: () => base44.entities.LeaseAgreement.list(),
  });

  // Fetch cost entries
  const { data: costs = [] } = useQuery({
    queryKey: ['costs'],
    queryFn: () => base44.entities.CostEntry.list(),
  });

  // Fetch analytics
  const { data: analytics = [] } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => base44.entities.Analytics.list(),
  });

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    let filteredUnits = units;
    let filteredLeases = leases;
    let filteredCosts = costs;

    if (filters.buildingId) {
      filteredUnits = units.filter(u => u.building_id === filters.buildingId);
      filteredLeases = leases.filter(l => filteredUnits.some(u => u.id === l.unit_id));
      filteredCosts = costs.filter(c => c.building_id === filters.buildingId);
    }

    if (filters.unitType) {
      filteredUnits = filteredUnits.filter(u => u.unit_type === filters.unitType);
      filteredLeases = leases.filter(l => filteredUnits.some(u => u.id === l.unit_id));
    }

    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      filteredLeases = filteredLeases.filter(l => {
        const leaseStart = new Date(l.start_date);
        return leaseStart >= start && leaseStart <= end;
      });
      filteredCosts = filteredCosts.filter(c => {
        const costDate = new Date(c.date_incurred);
        return costDate >= start && costDate <= end;
      });
    }

    return {
      units: filteredUnits,
      leases: filteredLeases,
      costs: filteredCosts,
    };
  }, [filters, units, leases, costs]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Building className="w-8 h-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-slate-900">Objektanalyse</h1>
          </div>
          <p className="text-slate-600">Detaillierte Analyse und Kennzahlen zu Ihren Immobilien</p>
        </div>

        {/* Filters */}
        <PropertyFilters
          buildings={buildings}
          units={units}
          onFilterChange={setFilters}
          currentFilters={filters}
        />

        {/* Stats Cards */}
        <PropertyStatsCards
          units={filteredData.units}
          leases={filteredData.leases}
          costs={filteredData.costs}
        />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PropertyOccupancyChart
            units={filteredData.units}
            leases={filteredData.leases}
          />
          <RentDevelopmentChart leases={filteredData.leases} />
        </div>

        {/* Maintenance Costs */}
        <MaintenanceCostChart costs={filteredData.costs} />
      </div>
    </div>
  );
}