/**
 * User Management Hooks
 * Provides React Query hooks for interacting with the User Management API
 * Only includes methods that exist in the backend
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userRepository } from '../data/repo.current';
import { CreateUserDTO, UpdateUserDTO, UserFilters } from '../types';
import { toast } from 'sonner';

// ============================================================================
// User Queries
// ============================================================================

export const useUsers = (filters?: UserFilters) => {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => userRepository.getAll(filters)
  });
};

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['users', 'me'],
    queryFn: () => userRepository.getCurrentUser()
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: ['users', id],
    queryFn: () => userRepository.getById(id),
    enabled: !!id
  });
};

// ============================================================================
// User Mutations
// ============================================================================

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserDTO) => {
      // Backend now accepts: email, password, first_name, last_name, household_id, is_active, is_staff
      // If first_name or last_name is provided, backend automatically creates Person and Profile records
      return await userRepository.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create user');
      console.error('Error creating user:', error);
    }
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateUserDTO }) => {
      // Extract first_name and last_name from the data
      const { first_name, last_name, ...userData } = data;

      // Step 1: Update user fields (email, is_active, etc.)
      await userRepository.update(id, userData);

      // Step 2: If first_name or last_name provided, update person data
      if (first_name || last_name) {
        await userRepository.updatePerson(id, {
          id,
          ...(first_name && { first_name }),
          ...(last_name && { last_name })
        });
      }

      // Return the updated user
      return userRepository.getById(id);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users', id] });
      toast.success('User updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update user');
      console.error('Error updating user:', error);
    }
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete user');
      console.error('Error deleting user:', error);
    }
  });
};

export const useSoftDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      userRepository.softDelete(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User account soft deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to soft delete user');
      console.error('Error soft deleting user:', error);
    }
  });
};

export const useReactivateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userRepository.reactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User account reactivated successfully');
    },
    onError: (error) => {
      toast.error('Failed to reactivate user');
      console.error('Error reactivating user:', error);
    }
  });
};

// ============================================================================
// Role Queries & Mutations
// ============================================================================

export const useRoles = () => {
  return useQuery({
    queryKey: ['roles'],
    queryFn: () => userRepository.getRoles()
  });
};

export const useUserRoles = (userId: string) => {
  return useQuery({
    queryKey: ['users', userId, 'roles'],
    queryFn: () => userRepository.getUserRoles(userId),
    enabled: !!userId
  });
};

// ============================================================================
// Communication Preferences
// ============================================================================

export const useUserPreferences = (userId: string) => {
  return useQuery({
    queryKey: ['users', userId, 'preferences'],
    queryFn: () => userRepository.getPreferences(userId),
    enabled: !!userId
  });
};

// ============================================================================
// Emergency Contacts
// ============================================================================

export const useEmergencyContacts = (userId: string) => {
  return useQuery({
    queryKey: ['users', userId, 'emergency-contacts'],
    queryFn: () => userRepository.getEmergencyContacts(userId),
    enabled: !!userId
  });
};
