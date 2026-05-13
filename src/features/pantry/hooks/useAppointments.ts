import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pantryRepository } from '../data/repo.current';
import {
  PantryServiceFilter,
  PantryRegistrationRequest,
  PantryRegistration
} from '../types';

const SERVICES_QUERY_KEY = 'pantry-services';
const REGISTRATIONS_QUERY_KEY = 'pantry-registrations';

// Pantry Services Hooks
export function usePantryServices(filter?: PantryServiceFilter) {
  return useQuery({
    queryKey: [SERVICES_QUERY_KEY, 'list', filter],
    queryFn: () => pantryRepository.listServices(filter),
  });
}

export function usePantryService(id: string) {
  return useQuery({
    queryKey: [SERVICES_QUERY_KEY, id],
    queryFn: () => pantryRepository.getService(id),
    enabled: !!id,
  });
}

// Pantry Registrations Hooks
export function usePantryRegistrations(userId?: string) {
  return useQuery({
    queryKey: [REGISTRATIONS_QUERY_KEY, 'list', userId],
    queryFn: () => pantryRepository.listRegistrations(userId),
  });
}

export function usePantryRegistration(id: string) {
  return useQuery({
    queryKey: [REGISTRATIONS_QUERY_KEY, id],
    queryFn: () => pantryRepository.getRegistration(id),
    enabled: !!id,
  });
}

export function useRegisterForPantryService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: PantryRegistrationRequest) =>
      pantryRepository.registerForService(request),
    onSuccess: () => {
      // Invalidate relevant queries after successful registration
      queryClient.invalidateQueries({ queryKey: [REGISTRATIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [SERVICES_QUERY_KEY] });
    }
  });
}

export function useCancelPantryRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registrationId: string) =>
      pantryRepository.cancelRegistration(registrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [REGISTRATIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [SERVICES_QUERY_KEY] });
    }
  });
}

export function useReschedulePantryRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ registrationId, newServiceId }: { registrationId: string; newServiceId: string }) =>
      pantryRepository.rescheduleRegistration(registrationId, newServiceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [REGISTRATIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [SERVICES_QUERY_KEY] });
    }
  });
}