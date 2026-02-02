import { useQuery } from '@tanstack/react-query';
import { tenantService } from '@/components/services/supabaseIntegration';

export function useSupabaseTenants(orgId) {
  return useQuery({
    queryKey: ['tenants', orgId],
    queryFn: () => tenantService.getByOrg(orgId),
    enabled: !!orgId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseTenantByUnit(unitId) {
  return useQuery({
    queryKey: ['tenant-by-unit', unitId],
    queryFn: () => tenantService.getByUnit(unitId),
    enabled: !!unitId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseTenant(tenantId) {
  return useQuery({
    queryKey: ['tenant', tenantId],
    queryFn: () => tenantService.getById(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000
  });
}