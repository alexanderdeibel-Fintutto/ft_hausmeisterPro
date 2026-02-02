import { useQuery } from '@tanstack/react-query';
import { meterService, meterReadingService } from '@/components/services/supabaseIntegration';

export function useSupabseMeters(buildingId) {
  return useQuery({
    queryKey: ['meters', buildingId],
    queryFn: () => meterService.getByBuilding(buildingId),
    enabled: !!buildingId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabseUnitMeters(unitId) {
  return useQuery({
    queryKey: ['unit-meters', unitId],
    queryFn: () => meterService.getByUnit(unitId),
    enabled: !!unitId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseMeterReadings(meterId, limit = 50) {
  return useQuery({
    queryKey: ['meter-readings', meterId],
    queryFn: () => meterReadingService.getByMeter(meterId, limit),
    enabled: !!meterId,
    staleTime: 5 * 60 * 1000
  });
}

export function useSupabaseMeterReadingsByBuilding(buildingId, startDate, endDate) {
  return useQuery({
    queryKey: ['meter-readings-building', buildingId, startDate, endDate],
    queryFn: () => meterReadingService.getByBuilding(buildingId, startDate, endDate),
    enabled: !!buildingId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000
  });
}