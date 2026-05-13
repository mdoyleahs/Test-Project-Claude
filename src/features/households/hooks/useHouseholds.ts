/**
 * Household Management Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { householdRepository } from '../data/repo.current';
import type { CreateHouseholdMemberRequest } from '../types';

/**
 * Hook to fetch the current user's household
 */
export function useMyHousehold() {
  return useQuery({
    queryKey: ['my-household'],
    queryFn: () => householdRepository.getMyHousehold(),
    retry: 1,
  });
}

/**
 * Hook to fetch the current user's household members
 */
export function useMyHouseholdMembers() {
  return useQuery({
    queryKey: ['my-household-members'],
    queryFn: () => householdRepository.getMyHouseholdMembers(),
  });
}

/**
 * Hook to add a member to the current user's household
 */
export function useAddHouseholdMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (member: CreateHouseholdMemberRequest) =>
      householdRepository.addMemberToMyHousehold(member),
    onSuccess: () => {
      // Invalidate and refetch household members
      queryClient.invalidateQueries({ queryKey: ['my-household-members'] });
      queryClient.invalidateQueries({ queryKey: ['my-household'] });
    },
  });
}
