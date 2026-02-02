import { useQuery } from '@tanstack/react-query';
import { unitService } from '@/components/services/supabaseIntegration';

export function useSupabaseUnits(buildingId) {
  return useQuery({
    queryKey: ['units', buildingId],
    queryFn: () => unitService.getByBuilding(buildingId),
    enabled: !!buildingId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseUnit(unitId) {
  return useQuery({
    queryKey: ['unit', unitId],
    queryFn: () => unitService.getById(unitId),
    enabled: !!unitId,
    staleTime: 5 * 60 * 1000
  });
}