/**
 * Django API implementation for user settings repository.
 * Connects to backend/apps/profiles/ endpoints.
 */

import { UserSettings, UserSettingsRepository, ProfileStatus } from './repo.interface';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

class DjangoUserSettingsRepository implements UserSettingsRepository {
  private apiUrl = apiUrl;

  async getUserSettings(): Promise<UserSettings> {
    try {
      const response = await fetch(`${this.apiUrl}/api/profiles/settings/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          // Return default empty settings if profile doesn't exist
          return this.getDefaultSettings();
        }
        throw new Error(`Failed to fetch user settings: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapBackendToFrontend(data);
    } catch (error) {
      console.error('Error fetching user settings:', error);
      throw error;
    }
  }

  async updateUserSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    try {
      const response = await fetch(`${this.apiUrl}/api/profiles/settings/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(this.mapFrontendToBackend(settings)),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
          errorData.message ||
          `Failed to update user settings: ${response.statusText}`
        );
      }

      const data = await response.json();
      return this.mapBackendToFrontend(data);
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw error;
    }
  }

  async checkProfileComplete(): Promise<ProfileStatus> {
    try {
      const response = await fetch(`${this.apiUrl}/api/profiles/check-complete/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to check profile status: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error checking profile status:', error);
      return {
        profile_complete: false,
        has_emergency_contact: false,
        has_address: false,
      };
    }
  }

  private mapBackendToFrontend(data: any): UserSettings {
    return {
      // Profile Tab
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      email: data.email || '',
      phone: data.phone || '',
      date_of_birth: data.date_of_birth || null,
      gender: data.gender || '',

      // Personal Info - Address
      address_street: data.address_street || '',
      address_line_2: data.address_line_2 || '',
      address_city: data.address_city || '',
      address_state: data.address_state || '',
      address_zip: data.address_zip || '',
      address_country: data.address_country || 'United States',

      // Personal Info - Emergency Contact
      emergency_contact_name: data.emergency_contact_name || '',
      emergency_contact_phone: data.emergency_contact_phone || '',
      emergency_contact_email: data.emergency_contact_email || '',
      emergency_contact_relationship: data.emergency_contact_relationship || '',

      // Volunteer Tab
      has_volunteered_before: data.has_volunteered_before || false,
      volunteer_availability: data.volunteer_availability || '',
      days_available: data.days_available || [],
      communication_preferences: data.communication_preferences || [],
    };
  }

  private mapFrontendToBackend(settings: Partial<UserSettings>): any {
    // Only send fields that were provided
    const mapped: any = {};

    // Profile Tab
    if (settings.first_name !== undefined) mapped.first_name = settings.first_name;
    if (settings.last_name !== undefined) mapped.last_name = settings.last_name;
    if (settings.phone !== undefined) mapped.phone = settings.phone;
    if (settings.date_of_birth !== undefined) mapped.date_of_birth = settings.date_of_birth;
    if (settings.gender !== undefined) mapped.gender = settings.gender;

    // Personal Info - Address
    if (settings.address_street !== undefined) mapped.address_street = settings.address_street;
    if (settings.address_line_2 !== undefined) mapped.address_line_2 = settings.address_line_2;
    if (settings.address_city !== undefined) mapped.address_city = settings.address_city;
    if (settings.address_state !== undefined) mapped.address_state = settings.address_state;
    if (settings.address_zip !== undefined) mapped.address_zip = settings.address_zip;
    if (settings.address_country !== undefined) mapped.address_country = settings.address_country;

    // Personal Info - Emergency Contact
    if (settings.emergency_contact_name !== undefined) mapped.emergency_contact_name = settings.emergency_contact_name;
    if (settings.emergency_contact_phone !== undefined) mapped.emergency_contact_phone = settings.emergency_contact_phone;
    if (settings.emergency_contact_email !== undefined) mapped.emergency_contact_email = settings.emergency_contact_email;
    if (settings.emergency_contact_relationship !== undefined) mapped.emergency_contact_relationship = settings.emergency_contact_relationship;

    // Volunteer Tab
    if (settings.has_volunteered_before !== undefined) mapped.has_volunteered_before = settings.has_volunteered_before;
    if (settings.volunteer_availability !== undefined) mapped.volunteer_availability = settings.volunteer_availability;
    if (settings.days_available !== undefined) mapped.days_available = settings.days_available;
    if (settings.communication_preferences !== undefined) mapped.communication_preferences = settings.communication_preferences;

    return mapped;
  }

  private getDefaultSettings(): UserSettings {
    return {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      date_of_birth: null,
      gender: '',
      address_street: '',
      address_line_2: '',
      address_city: '',
      address_state: '',
      address_zip: '',
      address_country: 'United States',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      emergency_contact_email: '',
      emergency_contact_relationship: '',
      has_volunteered_before: false,
      volunteer_availability: '',
      days_available: [],
      communication_preferences: [],
    };
  }
}

export const djangoUserSettingsRepository = new DjangoUserSettingsRepository();