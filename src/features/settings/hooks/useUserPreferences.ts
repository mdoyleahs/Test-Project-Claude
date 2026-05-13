import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userSettingsRepository } from '../data/repo.current';
import { UserSettings, ProfileStatus } from '../data/repo.interface';
import { toast } from 'sonner';

// User preferences queries
export function useUserSettings() {
  return useQuery({
    queryKey: ['user-settings'],
    queryFn: () => userSettingsRepository.getUserSettings(),
  });
}

export function useUpdateUserSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: Partial<UserSettings>) =>
      userSettingsRepository.updateUserSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings'] });
      queryClient.invalidateQueries({ queryKey: ['profile-status'] });
      toast.success('Settings saved successfully');
    },
    onError: (error) => {
      toast.error('Failed to save settings');
      console.error('Error saving settings:', error);
    },
  });
}

// Profile completeness check
export function useProfileStatus() {
  return useQuery({
    queryKey: ['profile-status'],
    queryFn: () => userSettingsRepository.checkProfileComplete(),
  });
}

// Communication preferences
export function useCommunicationPreferences() {
  return useQuery({
    queryKey: ['communication-preferences'],
    queryFn: async () => {
      const settings = await userSettingsRepository.getUserSettings();
      return settings.communication_preferences;
    },
  });
}

export function useUpdateCommunicationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences: ('SMS' | 'Email' | 'Phone')[]) =>
      userSettingsRepository.updateUserSettings({
        communication_preferences: preferences,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings'] });
      queryClient.invalidateQueries({ queryKey: ['communication-preferences'] });
      toast.success('Communication preferences updated');
    },
    onError: (error) => {
      toast.error('Failed to update preferences');
      console.error('Error updating preferences:', error);
    },
  });
}

// Volunteer availability
export function useVolunteerAvailability() {
  return useQuery({
    queryKey: ['volunteer-availability'],
    queryFn: async () => {
      const settings = await userSettingsRepository.getUserSettings();
      return {
        availability: settings.volunteer_availability,
        daysAvailable: settings.days_available,
        hasVolunteered: settings.has_volunteered_before,
      };
    },
  });
}

export function useUpdateVolunteerAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (availability: {
      volunteer_availability?: UserSettings['volunteer_availability'];
      days_available?: UserSettings['days_available'];
      has_volunteered_before?: boolean;
    }) => userSettingsRepository.updateUserSettings(availability),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings'] });
      queryClient.invalidateQueries({ queryKey: ['volunteer-availability'] });
      toast.success('Volunteer availability updated');
    },
    onError: (error) => {
      toast.error('Failed to update availability');
      console.error('Error updating availability:', error);
    },
  });
}

// Emergency contact
export function useEmergencyContact() {
  return useQuery({
    queryKey: ['emergency-contact'],
    queryFn: async () => {
      const settings = await userSettingsRepository.getUserSettings();
      return {
        name: settings.emergency_contact_name,
        phone: settings.emergency_contact_phone,
        email: settings.emergency_contact_email,
        relationship: settings.emergency_contact_relationship,
      };
    },
  });
}

export function useUpdateEmergencyContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (contact: {
      emergency_contact_name: string;
      emergency_contact_phone: string;
      emergency_contact_email?: string;
      emergency_contact_relationship?: UserSettings['emergency_contact_relationship'];
    }) => userSettingsRepository.updateUserSettings(contact),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings'] });
      queryClient.invalidateQueries({ queryKey: ['emergency-contact'] });
      queryClient.invalidateQueries({ queryKey: ['profile-status'] });
      toast.success('Emergency contact updated');
    },
    onError: (error) => {
      toast.error('Failed to update emergency contact');
      console.error('Error updating emergency contact:', error);
    },
  });
}