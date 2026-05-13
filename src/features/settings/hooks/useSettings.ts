import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appSettingsService } from '@/services/appSettingsService';
import { AppSettings } from '../types';
import { toast } from 'sonner';

// Organization settings queries
export function useOrganizationSettings() {
  return useQuery({
    queryKey: ['organization-settings'],
    queryFn: () => appSettingsService.getSettings(),
  });
}

export function useUpdateOrganizationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: Partial<AppSettings>) =>
      appSettingsService.updateSettings(settings),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['organization-settings'] });
      // Apply theme changes immediately
      if (data.organization) {
        appSettingsService.applyTheme(data.organization);
      }
      toast.success('Settings updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update settings');
      console.error('Error updating settings:', error);
    },
  });
}

// Communication settings
export function useCommunicationSettings() {
  return useQuery({
    queryKey: ['communication-settings'],
    queryFn: async () => {
      const settings = await appSettingsService.getSettings();
      return settings.communication;
    },
  });
}

// Integration settings
export function useIntegrationSettings() {
  return useQuery({
    queryKey: ['integration-settings'],
    queryFn: async () => {
      const settings = await appSettingsService.getSettings();
      return settings.integrations;
    },
  });
}

// Security settings
export function useSecuritySettings() {
  return useQuery({
    queryKey: ['security-settings'],
    queryFn: async () => {
      const settings = await appSettingsService.getSettings();
      return settings.security;
    },
  });
}

// Feature settings
export function useFeatureSettings() {
  return useQuery({
    queryKey: ['feature-settings'],
    queryFn: async () => {
      const settings = await appSettingsService.getSettings();
      return settings.features;
    },
  });
}

// Test integration connection
export function useTestIntegration() {
  return useMutation({
    mutationFn: ({ type, config }: { type: string; config: any }) =>
      appSettingsService.testIntegration(type, config),
    onSuccess: (result) => {
      if (result.success) {
        toast.success(`${result.service} connection successful`);
      } else {
        toast.error(result.message || 'Connection failed');
      }
    },
    onError: (error) => {
      toast.error('Failed to test connection');
      console.error('Error testing connection:', error);
    },
  });
}

// Reset settings to defaults
export function useResetSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => appSettingsService.resetToDefaults(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-settings'] });
      toast.success('Settings reset to defaults');
    },
    onError: (error) => {
      toast.error('Failed to reset settings');
      console.error('Error resetting settings:', error);
    },
  });
}