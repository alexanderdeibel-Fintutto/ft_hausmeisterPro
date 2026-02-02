import { useQuery } from '@tanstack/react-query';
import { buildingService } from '@/components/services/supabaseIntegration';

export function useSupabaseBuildings(orgId) {
  return useQuery({
    queryKey: ['buildings', orgId],
    queryFn: () => buildingService.getAll(orgId),
    enabled: !!orgId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabseBuilding(buildingId) {
  return useQuery({
    queryKey: ['building', buildingId],
    queryFn: () => buildingService.getById(buildingId),
    enabled: !!buildingId,
    staleTime: 5 * 60 * 1000
  });
}