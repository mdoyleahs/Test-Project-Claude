/**
 * TanStack Query Hooks for Events
 * React hooks that use the repository interface for data operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions
} from '@tanstack/react-query';
import { eventsRepository } from '../data/repo.current';
import type {
  Event,
  EventWithDetails,
  EventRegistration,
  CreateEventDTO,
  CreateEventRegistrationDTO,
  UpdateEventDTO,
  UpdateEventRegistrationDTO,
  EventFilters,
  EventRegistrationFilters,
  EventResponse,
  EventWithDetailsResponse,
  EventListResponse,
  EventRegistrationResponse,
  EventRegistrationListResponse
} from '../types';
import { RepositoryError } from '../data/repo.interface';

// Query key factory
const eventsKeys = {
  all: ['events'] as const,
  lists: () => [...eventsKeys.all, 'list'] as const,
  list: (filters?: EventFilters) => [...eventsKeys.lists(), filters] as const,
  details: () => [...eventsKeys.all, 'detail'] as const,
  detail: (id: string) => [...eventsKeys.details(), id] as const,
  registrations: () => ['event-registrations'] as const,
  registration: (id: string) => [...eventsKeys.registrations(), id] as const,
  userRegistrations: (userId: string) => [...eventsKeys.registrations(), 'user', userId] as const,
};

/**
 * Hook to list events with filters
 */
export function useListEvents(
  filters?: EventFilters,
  options?: UseQueryOptions<EventListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: eventsKeys.list(filters),
    queryFn: () => eventsRepository.listEvents(filters),
    staleTime: 30000,
    ...options
  });
}

/**
 * Legacy hook for compatibility with existing code
 */
export function useEvents(filters?: EventFilters) {
  const query = useListEvents(filters);

  return {
    events: query.data?.data || [],
    loading: query.isLoading,
    error: query.error?.message || null,
    total: query.data?.totalCount || 0,
    page: query.data?.page || 1,
    totalPages: query.data?.totalPages || 0,
    refetch: query.refetch
  };
}

/**
 * Hook to get a single event
 */
export function useGetEvent(
  id: string,
  options?: UseQueryOptions<EventResponse, RepositoryError>
) {
  return useQuery({
    queryKey: eventsKeys.detail(id),
    queryFn: () => eventsRepository.getEvent(id),
    enabled: !!id,
    staleTime: 30000,
    ...options
  });
}

/**
 * Hook to get event with full details
 */
export function useGetEventWithDetails(
  id: string,
  options?: UseQueryOptions<EventWithDetailsResponse, RepositoryError>
) {
  return useQuery({
    queryKey: ['event-details', id],
    queryFn: () => eventsRepository.getEventWithDetails(id),
    enabled: !!id,
    staleTime: 30000,
    ...options
  });
}

/**
 * Legacy hook for compatibility
 */
export function useEvent(id: string) {
  const query = useGetEventWithDetails(id);

  return {
    event: query.data?.data || null,
    loading: query.isLoading,
    error: query.error?.message || null,
    refetch: query.refetch
  };
}

/**
 * Hook to create a new event
 */
export function useCreateEvent(
  options?: UseMutationOptions<EventResponse, RepositoryError, CreateEventDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEventDTO) => eventsRepository.createEvent(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
      if (response.data) {
        queryClient.setQueryData(eventsKeys.detail(response.data.id), response);
      }
    },
    ...options
  });
}

/**
 * Hook to update an event
 */
export function useUpdateEvent(
  options?: UseMutationOptions<EventResponse, RepositoryError, UpdateEventDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateEventDTO) => eventsRepository.updateEvent(data),
    onSuccess: (response, variables) => {
      if (response.data) {
        queryClient.setQueryData(eventsKeys.detail(variables.id), response);
      }
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    },
    ...options
  });
}

/**
 * Hook to delete an event
 */
export function useDeleteEvent(
  options?: UseMutationOptions<{ success: boolean; message?: string }, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsRepository.deleteEvent(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: eventsKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    },
    ...options
  });
}

/**
 * Hook to list event registrations
 */
export function useListEventRegistrations(
  filters?: EventRegistrationFilters,
  options?: UseQueryOptions<EventRegistrationListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: ['event-registrations', 'list', filters],
    queryFn: () => eventsRepository.listRegistrations(filters),
    staleTime: 30000,
    ...options
  });
}

/**
 * Hook to get user's event registrations
 */
export function useGetUserRegistrations(
  userId: string,
  options?: UseQueryOptions<EventRegistrationListResponse, RepositoryError>
) {
  return useQuery({
    queryKey: eventsKeys.userRegistrations(userId),
    queryFn: () => eventsRepository.getUserRegistrations(userId),
    enabled: !!userId,
    staleTime: 30000,
    ...options
  });
}

/**
 * Legacy hook for compatibility
 */
export function useUserEventRegistrations(userId: string) {
  const query = useGetUserRegistrations(userId);
  const queryClient = useQueryClient();

  const registerForEvent = useMutation({
    mutationFn: (data: CreateEventRegistrationDTO) =>
      eventsRepository.createRegistration(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.userRegistrations(userId) });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    }
  });

  const cancelRegistration = useMutation({
    mutationFn: (registrationId: string) =>
      eventsRepository.cancelRegistration(registrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.userRegistrations(userId) });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    }
  });

  const rescheduleRegistration = useMutation({
    mutationFn: ({ registrationId, newEventId }: { registrationId: string; newEventId: string }) =>
      eventsRepository.rescheduleRegistration(registrationId, newEventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.userRegistrations(userId) });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    }
  });

  return {
    registrations: query.data?.data || [],
    loading: query.isLoading,
    error: query.error?.message || null,
    refetch: query.refetch,
    registerForEvent: async (registration: Omit<EventRegistration, 'id' | 'registeredDate' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      try {
        await registerForEvent.mutateAsync({
          eventId: registration.eventId,
          numberOfAttendees: registration.numberOfAttendees,
          specialRequests: registration.specialRequests,
          emergencyContact: registration.emergencyContact,
          waiverSigned: registration.waiverSigned
        });
        return true;
      } catch {
        return false;
      }
    },
    cancelRegistration: async (registrationId: string) => {
      try {
        await cancelRegistration.mutateAsync(registrationId);
        return true;
      } catch {
        return false;
      }
    },
    rescheduleRegistration: async (registrationId: string, newEventId: string) => {
      try {
        await rescheduleRegistration.mutateAsync({ registrationId, newEventId });
        return true;
      } catch {
        return false;
      }
    }
  };
}

/**
 * Hook to create an event registration
 */
export function useCreateEventRegistration(
  userId: string,
  options?: UseMutationOptions<EventRegistrationResponse, RepositoryError, CreateEventRegistrationDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEventRegistrationDTO) =>
      eventsRepository.createRegistration(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.userRegistrations(userId) });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: eventsKeys.registrations() });
    },
    ...options
  });
}

/**
 * Hook to update an event registration
 */
export function useUpdateEventRegistration(
  options?: UseMutationOptions<EventRegistrationResponse, RepositoryError, UpdateEventRegistrationDTO>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateEventRegistrationDTO) => eventsRepository.updateRegistration(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: eventsKeys.registration(variables.id) });
    },
    ...options
  });
}

/**
 * Hook to cancel an event registration
 */
export function useCancelEventRegistration(
  options?: UseMutationOptions<{ success: boolean; message?: string }, RepositoryError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsRepository.cancelRegistration(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    },
    ...options
  });
}

/**
 * Hook to reschedule an event registration
 */
export function useRescheduleEventRegistration(
  options?: UseMutationOptions<EventRegistrationResponse, RepositoryError, { registrationId: string; newEventId: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ registrationId, newEventId }) =>
      eventsRepository.rescheduleRegistration(registrationId, newEventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventsKeys.lists() });
    },
    ...options
  });
}