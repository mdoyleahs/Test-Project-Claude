import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { newsletterRepository } from '../data/repo.current';
import { Subscriber, SubscriberSegment } from '../types';
import { toast } from 'sonner';

// Subscriber queries
export function useSubscribers() {
  return useQuery({
    queryKey: ['subscribers'],
    queryFn: () => newsletterRepository.getSubscribers(),
  });
}

// Subscriber mutations
export function useAddSubscriber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subscriber: Partial<Subscriber>) => newsletterRepository.addSubscriber(subscriber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success('Subscriber added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add subscriber');
      console.error('Error adding subscriber:', error);
    },
  });
}

export function useUpdateSubscriber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Subscriber> }) =>
      newsletterRepository.updateSubscriber(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success('Subscriber updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update subscriber');
      console.error('Error updating subscriber:', error);
    },
  });
}

export function useDeleteSubscriber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => newsletterRepository.deleteSubscriber(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success('Subscriber deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete subscriber');
      console.error('Error deleting subscriber:', error);
    },
  });
}

export function useBulkDeleteSubscribers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => newsletterRepository.bulkDeleteSubscribers(ids),
    onSuccess: (_, ids) => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success(`${ids.length} subscribers deleted successfully`);
    },
    onError: (error) => {
      toast.error('Failed to delete subscribers');
      console.error('Error deleting subscribers:', error);
    },
  });
}

export function useBulkUnsubscribe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => newsletterRepository.bulkUnsubscribe(ids),
    onSuccess: (_, ids) => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success(`${ids.length} subscribers unsubscribed successfully`);
    },
    onError: (error) => {
      toast.error('Failed to unsubscribe subscribers');
      console.error('Error unsubscribing subscribers:', error);
    },
  });
}

export function useBulkResubscribe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => newsletterRepository.bulkResubscribe(ids),
    onSuccess: (_, ids) => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success(`${ids.length} subscribers resubscribed successfully`);
    },
    onError: (error) => {
      toast.error('Failed to resubscribe subscribers');
      console.error('Error resubscribing subscribers:', error);
    },
  });
}

export function useImportSubscribers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: FormData) => newsletterRepository.importSubscribers(file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success(`Imported ${result.imported} subscribers (${result.failed} failed)`);
    },
    onError: (error) => {
      toast.error('Failed to import subscribers');
      console.error('Error importing subscribers:', error);
    },
  });
}

export function useExportSubscribers() {
  return useMutation({
    mutationFn: () => newsletterRepository.exportSubscribers(),
    onSuccess: (csv) => {
      // Create download link
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'subscribers.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('Subscribers exported successfully');
    },
    onError: (error) => {
      toast.error('Failed to export subscribers');
      console.error('Error exporting subscribers:', error);
    },
  });
}

// Segment queries
export function useSegments() {
  return useQuery({
    queryKey: ['segments'],
    queryFn: () => newsletterRepository.getSegments(),
  });
}

// Segment mutations
export function useCreateSegment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (segment: Partial<SubscriberSegment>) => newsletterRepository.createSegment(segment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['segments'] });
      toast.success('Segment created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create segment');
      console.error('Error creating segment:', error);
    },
  });
}

export function useUpdateSegment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<SubscriberSegment> }) =>
      newsletterRepository.updateSegment(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['segments'] });
      toast.success('Segment updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update segment');
      console.error('Error updating segment:', error);
    },
  });
}

export function useDeleteSegment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => newsletterRepository.deleteSegment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['segments'] });
      toast.success('Segment deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete segment');
      console.error('Error deleting segment:', error);
    },
  });
}