import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { locationRepository } from '../data/repo.current';
import { CreateLocationDTO, UpdateLocationDTO } from '../types';
import { toast } from 'sonner';

export const useLocations = () => {
  return useQuery({
    queryKey: ['locations'],
    queryFn: () => locationRepository.getAll()
  });
};

export const useLocation = (id: string) => {
  return useQuery({
    queryKey: ['locations', id],
    queryFn: () => locationRepository.getById(id),
    enabled: !!id
  });
};

export const useLocationsByType = (type: 'main' | 'satellite' | 'partner') => {
  return useQuery({
    queryKey: ['locations', 'type', type],
    queryFn: () => locationRepository.getByType(type),
    enabled: !!type
  });
};

export const useCreateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLocationDTO) => locationRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      toast.success('Location created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create location');
      console.error('Error creating location:', error);
    }
  });
};

export const useUpdateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLocationDTO }) => 
      locationRepository.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['locations', id] });
      toast.success('Location updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update location');
      console.error('Error updating location:', error);
    }
  });
};

export const useDeleteLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => locationRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      toast.success('Location deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete location');
      console.error('Error deleting location:', error);
    }
  });
};

export const useToggleLocationActive = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => 
      locationRepository.toggleActive(id, isActive),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['locations', id] });
      toast.success('Location status updated');
    },
    onError: (error) => {
      toast.error('Failed to update location status');
      console.error('Error toggling location active status:', error);
    }
  });
};