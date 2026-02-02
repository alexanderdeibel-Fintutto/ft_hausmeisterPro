import { useQuery } from '@tanstack/react-query';
import { leaseService } from '@/components/services/supabaseIntegration';

export function useSupabaseLeases(buildingId) {
  return useQuery({
    queryKey: ['leases', buildingId],
    queryFn: () => leaseService.getByBuilding(buildingId),
    enabled: !!buildingId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseUnitLeases(unitId) {
  return useQuery({
    queryKey: ['unit-leases', unitId],
    queryFn: () => leaseService.getByUnit(unitId),
    enabled: !!unitId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseLease(leaseId) {
  return useQuery({
    queryKey: ['lease', leaseId],
    queryFn: () => leaseService.getById(leaseId),
    enabled: !!leaseId,
    staleTime: 5 * 60 * 1000
  });
}