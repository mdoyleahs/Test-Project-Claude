/**
 * TanStack Query Hooks for Donations
 * React hooks that use the repository interface for data operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions
} from '@tanstack/react-query';
import { donationsRepository } from '../data/repo.current';
import type {
  Donation,
  DonationCampaign,
  PaymentMethod,
  DonorMetrics,
  CreateDonationDTO,
  CreateCampaignDTO,
  CreatePaymentMethodDTO,
  UpdateDonationDTO,
  UpdateCampaignDTO,
  DonationFilters,
  CampaignFilters,
  DonationResponse,
  DonationListResponse,
  CampaignResponse,
  CampaignListResponse,
  PaymentMethodResponse,
  PaymentMethodListResponse,
  DonorMetricsResponse
} from '../types';
import { RepositoryError } from '../data/repo.interface';

// Query key factory
const donationsKeys = {
  all: ['donations'] as const,
  campaigns: () => [...donationsKeys.all, 'campaigns'] as const,
  campaign: (id: string) => [...donationsKeys.campaigns(), id] as const,
  donations: () => [...donationsKeys.all, 'donations'] as const,
  donation: (id: string) => [...donationsKeys.donations(), id] as const,
  userDonations: (userId: string) => [...donationsKeys.donations(), 'user', userId] as const,
  paymentMethods: (userId: string) => [...donationsKeys.all, 'payment-methods', userId] as const,
  metrics: (userId: string) => [...donationsKeys.all, 'metrics', userId] as const,
  campaignMetrics: (campaignId: string) => [...donationsKeys.all, 'campaign-metrics', campaignId] as const,
};

// Campaign hooks
export function useActiveCampaigns(
  filters?: CampaignFilters,
  options?: UseQueryOptions<CampaignListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: [...donationsKeys.campaigns(), filters],
    queryFn: () => donationsRepository.getActiveCampaigns(filters),
    staleTime: 30000,
    ...options
  });
}

export function useCampaign(
  id: string,
  options?: UseQueryOptions<CampaignResponse, RepositoryError>
) {
  return useQuery({
    queryKey: donationsKeys.campaign(id),
    queryFn: () => donationsRepository.getCampaignById(id),
    enabled: !!id,
    staleTime: 30000,
    ...options
  });
}

export function useCreateCampaign(
  options?: UseMutationOptions<CampaignResponse, RepositoryError, CreateCampaignDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCampaignDTO) => donationsRepository.createCampaign(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: donationsKeys.campaigns() });
      if (response.data) {
        queryClient.setQueryData(donationsKeys.campaign(response.data.id), response);
      }
    },
    ...options
  });
}

export function useUpdateCampaign(
  options?: UseMutationOptions<CampaignResponse, RepositoryError, UpdateCampaignDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateCampaignDTO) => donationsRepository.updateCampaign(data),
    onSuccess: (response, variables) => {
      if (response.data) {
        queryClient.setQueryData(donationsKeys.campaign(variables.id), response);
      }
      queryClient.invalidateQueries({ queryKey: donationsKeys.campaigns() });
    },
    ...options
  });
}

export function useDeleteCampaign(
  options?: UseMutationOptions<{ success: boolean; message?: string }, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => donationsRepository.deleteCampaign(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: donationsKeys.campaign(id) });
      queryClient.invalidateQueries({ queryKey: donationsKeys.campaigns() });
    },
    ...options
  });
}

// Donation hooks
export function useUserDonations(
  userId: string,
  filters?: DonationFilters,
  options?: UseQueryOptions<DonationListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: [...donationsKeys.userDonations(userId), filters],
    queryFn: () => donationsRepository.getUserDonationHistory(userId, filters),
    enabled: !!userId,
    staleTime: 30000,
    ...options
  });
}

export function useDonation(
  id: string,
  options?: UseQueryOptions<DonationResponse, RepositoryError>
) {
  return useQuery({
    queryKey: donationsKeys.donation(id),
    queryFn: () => donationsRepository.getDonation(id),
    enabled: !!id,
    staleTime: 30000,
    ...options
  });
}

export function useMakeDonation(
  userId: string,
  options?: UseMutationOptions<DonationResponse, RepositoryError, CreateDonationDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDonationDTO) => donationsRepository.makeDonation(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: donationsKeys.userDonations(userId) });
      queryClient.invalidateQueries({ queryKey: donationsKeys.campaigns() });
      queryClient.invalidateQueries({ queryKey: donationsKeys.metrics(userId) });
    },
    ...options
  });
}

export function useUpdateDonationStatus(
  options?: UseMutationOptions<DonationResponse, RepositoryError, UpdateDonationDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateDonationDTO) => donationsRepository.updateDonationStatus(data),
    onSuccess: (response, variables) => {
      if (response.data) {
        queryClient.setQueryData(donationsKeys.donation(variables.id), response);
      }
      queryClient.invalidateQueries({ queryKey: donationsKeys.donations() });
    },
    ...options
  });
}

// Payment method hooks
export function usePaymentMethods(
  userId: string,
  options?: UseQueryOptions<PaymentMethodListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: donationsKeys.paymentMethods(userId),
    queryFn: () => donationsRepository.getUserPaymentMethods(userId),
    enabled: !!userId,
    staleTime: 30000,
    ...options
  });
}

export function useAddPaymentMethod(
  userId: string,
  options?: UseMutationOptions<PaymentMethodResponse, RepositoryError, CreatePaymentMethodDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePaymentMethodDTO) => donationsRepository.addPaymentMethod(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: donationsKeys.paymentMethods(userId) });
    },
    ...options
  });
}

export function useRemovePaymentMethod(
  userId: string,
  options?: UseMutationOptions<{ success: boolean; message?: string }, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => donationsRepository.removePaymentMethod(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: donationsKeys.paymentMethods(userId) });
    },
    ...options
  });
}

export function useSetDefaultPaymentMethod(
  userId: string,
  options?: UseMutationOptions<PaymentMethodResponse, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentMethodId: string) =>
      donationsRepository.setDefaultPaymentMethod(userId, paymentMethodId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: donationsKeys.paymentMethods(userId) });
    },
    ...options
  });
}

// Metrics hooks
export function useDonorMetrics(
  userId: string,
  options?: UseQueryOptions<DonorMetricsResponse, RepositoryError>
) {
  return useQuery({
    queryKey: donationsKeys.metrics(userId),
    queryFn: () => donationsRepository.getUserDonorMetrics(userId),
    enabled: !!userId,
    staleTime: 60000, // Cache for 1 minute
    ...options
  });
}

export function useCampaignMetrics(
  campaignId: string,
  options?: UseQueryOptions<{ raised: number; donorCount: number; averageDonation: number }, RepositoryError>
) {
  return useQuery({
    queryKey: donationsKeys.campaignMetrics(campaignId),
    queryFn: () => donationsRepository.getCampaignMetrics(campaignId),
    enabled: !!campaignId,
    staleTime: 60000, // Cache for 1 minute
    ...options
  });
}