/**
 * React Hooks for Partner Management
 * TanStack Query hooks for partner data operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions
} from '@tanstack/react-query';
import { partnerRepository } from '../data/repo.current';
import type { Partner, PartnerFormData } from '../types';
import { RepositoryError } from '../data/repo.interface';

const partnerKeys = {
  all: ['partners'] as const,
  lists: () => [...partnerKeys.all, 'list'] as const,
  list: () => [...partnerKeys.lists()] as const,
  active: () => [...partnerKeys.all, 'active'] as const,
  details: () => [...partnerKeys.all, 'detail'] as const,
  detail: (id: string) => [...partnerKeys.details(), id] as const,
};

export function usePartners(
  options?: UseQueryOptions<Partner[], RepositoryError>
) {
  return useQuery({
    queryKey: partnerKeys.list(),
    queryFn: () => partnerRepository.list(),
    staleTime: 30000,
    ...options
  });
}

export function useActivePartners(
  options?: UseQueryOptions<Partner[], RepositoryError>
) {
  return useQuery({
    queryKey: partnerKeys.active(),
    queryFn: () => partnerRepository.getActivePartners(),
    staleTime: 60000, // Active partners change less frequently
    ...options
  });
}

export function usePartner(
  id: string,
  options?: UseQueryOptions<Partner | null, RepositoryError>
) {
  return useQuery({
    queryKey: partnerKeys.detail(id),
    queryFn: () => partnerRepository.get(id),
    enabled: !!id,
    ...options
  });
}

export function useCreatePartner(
  options?: UseMutationOptions<Partner, RepositoryError, PartnerFormData>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PartnerFormData) => partnerRepository.create(data),
    onSuccess: (newPartner) => {
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
      queryClient.setQueryData(partnerKeys.detail(newPartner.id), newPartner);
    },
    ...options
  });
}

export function useUpdatePartner(
  options?: UseMutationOptions<Partner, RepositoryError, { id: string; data: Partial<PartnerFormData> }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => partnerRepository.update(id, data),
    onSuccess: (updatedPartner) => {
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
      queryClient.setQueryData(partnerKeys.detail(updatedPartner.id), updatedPartner);
    },
    ...options
  });
}

export function useDeletePartner(
  options?: UseMutationOptions<void, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => partnerRepository.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
      queryClient.removeQueries({ queryKey: partnerKeys.detail(id) });
    },
    ...options
  });
}