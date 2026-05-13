import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { newsletterRepository } from '../data/repo.current';
import { Newsletter, CampaignStats, MailchimpSettings, MailchimpAccountInfo, MailchimpList } from '../types';
import { toast } from 'sonner';

// Newsletter queries
export function useNewsletters() {
  return useQuery({
    queryKey: ['newsletters'],
    queryFn: () => newsletterRepository.getNewsletters(),
  });
}

export function useNewsletter(id: string) {
  return useQuery({
    queryKey: ['newsletter', id],
    queryFn: () => newsletterRepository.getNewsletter(id),
    enabled: !!id,
  });
}

// Newsletter mutations
export function useCreateNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Newsletter>) => newsletterRepository.createNewsletter(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
      toast.success('Newsletter created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create newsletter');
      console.error('Error creating newsletter:', error);
    },
  });
}

export function useUpdateNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Newsletter> }) =>
      newsletterRepository.updateNewsletter(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['newsletter', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
      toast.success('Newsletter updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update newsletter');
      console.error('Error updating newsletter:', error);
    },
  });
}

export function useDeleteNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => newsletterRepository.deleteNewsletter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
      toast.success('Newsletter deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete newsletter');
      console.error('Error deleting newsletter:', error);
    },
  });
}

export function useDuplicateNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => newsletterRepository.duplicateNewsletter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
      toast.success('Newsletter duplicated successfully');
    },
    onError: (error) => {
      toast.error('Failed to duplicate newsletter');
      console.error('Error duplicating newsletter:', error);
    },
  });
}

export function useSendNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => newsletterRepository.sendNewsletter(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['newsletter', id] });
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
      toast.success('Newsletter sent successfully');
    },
    onError: (error) => {
      toast.error('Failed to send newsletter');
      console.error('Error sending newsletter:', error);
    },
  });
}

export function useScheduleNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, scheduledAt }: { id: string; scheduledAt: Date }) =>
      newsletterRepository.scheduleNewsletter(id, scheduledAt),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['newsletter', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
      toast.success('Newsletter scheduled successfully');
    },
    onError: (error) => {
      toast.error('Failed to schedule newsletter');
      console.error('Error scheduling newsletter:', error);
    },
  });
}

export function useSendTestEmail() {
  return useMutation({
    mutationFn: ({ id, emails }: { id: string; emails: string[] }) =>
      newsletterRepository.sendTestEmail(id, emails),
    onSuccess: () => {
      toast.success('Test email sent successfully');
    },
    onError: (error) => {
      toast.error('Failed to send test email');
      console.error('Error sending test email:', error);
    },
  });
}

// Analytics queries
export function useCampaignAnalytics(campaignId: string, dateRange?: string) {
  return useQuery({
    queryKey: ['campaign-analytics', campaignId, dateRange],
    queryFn: () => newsletterRepository.getCampaignAnalytics(campaignId, dateRange),
    enabled: !!campaignId,
  });
}

export function useSubscriberActivity(campaignId: string) {
  return useQuery({
    queryKey: ['subscriber-activity', campaignId],
    queryFn: () => newsletterRepository.getSubscriberActivity(campaignId),
    enabled: !!campaignId,
  });
}

export function useExportAnalyticsReport() {
  return useMutation({
    mutationFn: ({ campaignId, dateRange }: { campaignId: string; dateRange?: string }) =>
      newsletterRepository.exportAnalyticsReport(campaignId, dateRange),
    onSuccess: (blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'campaign-analytics.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('Report exported successfully');
    },
    onError: (error) => {
      toast.error('Failed to export report');
      console.error('Error exporting report:', error);
    },
  });
}

// Mailchimp queries
export function useMailchimpSettings() {
  return useQuery({
    queryKey: ['mailchimp-settings'],
    queryFn: () => newsletterRepository.getMailchimpSettings(),
  });
}

export function useSaveMailchimpSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: MailchimpSettings) => newsletterRepository.saveMailchimpSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailchimp-settings'] });
      toast.success('Mailchimp settings saved successfully');
    },
    onError: (error) => {
      toast.error('Failed to save Mailchimp settings');
      console.error('Error saving Mailchimp settings:', error);
    },
  });
}

export function useTestMailchimpConnection() {
  return useMutation({
    mutationFn: ({ apiKey, serverPrefix }: { apiKey: string; serverPrefix: string }) =>
      newsletterRepository.testMailchimpConnection(apiKey, serverPrefix),
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Mailchimp connection successful');
      } else {
        toast.error(result.message || 'Mailchimp connection failed');
      }
    },
    onError: (error) => {
      toast.error('Failed to test Mailchimp connection');
      console.error('Error testing Mailchimp connection:', error);
    },
  });
}

export function useMailchimpAccountInfo() {
  return useQuery({
    queryKey: ['mailchimp-account'],
    queryFn: () => newsletterRepository.getMailchimpAccountInfo(),
  });
}

export function useMailchimpLists() {
  return useQuery({
    queryKey: ['mailchimp-lists'],
    queryFn: () => newsletterRepository.getMailchimpLists(),
  });
}

export function useMailchimpWebhooks() {
  return useQuery({
    queryKey: ['mailchimp-webhooks'],
    queryFn: () => newsletterRepository.getMailchimpWebhooks(),
  });
}

export function useSyncMailchimpSubscribers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => newsletterRepository.syncMailchimpSubscribers(),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      toast.success(`Synced ${result.synced} subscribers (${result.added} added, ${result.updated} updated)`);
    },
    onError: (error) => {
      toast.error('Failed to sync subscribers');
      console.error('Error syncing subscribers:', error);
    },
  });
}