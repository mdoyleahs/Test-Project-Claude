/**
 * TanStack Query Hooks for Volunteer Opportunities
 * React hooks that use the repository interface for data operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions
} from '@tanstack/react-query';
import { volunteerOpportunityRepository } from '../data/repo.current';
import type {
  VolunteerOpportunity,
  CreateVolunteerOpportunityDTO,
  UpdateVolunteerOpportunityDTO,
  VolunteerOpportunityFilters,
  VolunteerOpportunityResponse,
  VolunteerOpportunityListResponse,
  CreateVolunteerRegistrationDTO,
  VolunteerRegistrationResponse
} from '../types';
import { RepositoryError } from '../data/repo.interface';

const volunteerOpportunityKeys = {
  all: ['volunteer-opportunities'] as const,
  lists: () => [...volunteerOpportunityKeys.all, 'list'] as const,
  list: (filters?: VolunteerOpportunityFilters) => [...volunteerOpportunityKeys.lists(), filters] as const,
  details: () => [...volunteerOpportunityKeys.all, 'detail'] as const,
  detail: (id: string) => [...volunteerOpportunityKeys.details(), id] as const,
};

export function useVolunteerOpportunities(
  filters?: VolunteerOpportunityFilters,
  options?: UseQueryOptions<VolunteerOpportunityListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: volunteerOpportunityKeys.list(filters),
    queryFn: () => volunteerOpportunityRepository.list(filters),
    staleTime: 30000,
    ...options
  });
}

export function useVolunteerOpportunity(
  id: string,
  options?: UseQueryOptions<VolunteerOpportunityResponse, RepositoryError>
) {
  return useQuery({
    queryKey: volunteerOpportunityKeys.detail(id),
    queryFn: () => volunteerOpportunityRepository.get(id),
    enabled: !!id,
    staleTime: 30000,
    ...options
  });
}

export function useCreateVolunteerOpportunity(
  options?: UseMutationOptions<VolunteerOpportunityResponse, RepositoryError, CreateVolunteerOpportunityDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateVolunteerOpportunityDTO) => volunteerOpportunityRepository.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
      if (response.data) {
        queryClient.setQueryData(volunteerOpportunityKeys.detail(response.data.id), response);
      }
    },
    ...options
  });
}

export function useUpdateVolunteerOpportunity(
  options?: UseMutationOptions<VolunteerOpportunityResponse, RepositoryError, UpdateVolunteerOpportunityDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateVolunteerOpportunityDTO) => volunteerOpportunityRepository.update(data),
    onSuccess: (response, variables) => {
      if (response.data) {
        queryClient.setQueryData(volunteerOpportunityKeys.detail(variables.id), response);
      }
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
    },
    ...options
  });
}

export function useDeleteVolunteerOpportunity(
  options?: UseMutationOptions<{ success: boolean; message?: string }, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => volunteerOpportunityRepository.delete(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: volunteerOpportunityKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
    },
    ...options
  });
}

export function useRegisterForOpportunity(
  options?: UseMutationOptions<VolunteerRegistrationResponse, RepositoryError, CreateVolunteerRegistrationDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateVolunteerRegistrationDTO) => volunteerOpportunityRepository.register(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.all });
    },
    ...options
  });
}