/**
 * Mock implementation for user settings repository.
 * Simulates Django API responses for development.
 */

import { UserSettings, UserSettingsRepository, ProfileStatus } from './repo.interface';

class MockUserSettingsRepository implements UserSettingsRepository {
  private mockSettings: UserSettings | null = null;

  async getUserSettings(): Promise<UserSettings> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    // Get from localStorage or return defaults
    const storedData = localStorage.getItem('mock_user_settings');
    if (storedData) {
      this.mockSettings = JSON.parse(storedData);
    } else {
      this.mockSettings = this.getDefaultSettings();
    }

    return { ...this.mockSettings };
  }

  async updateUserSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Get current settings
    if (!this.mockSettings) {
      this.mockSettings = this.getDefaultSettings();
    }

    // Merge with updates
    this.mockSettings = {
      ...this.mockSettings,
      ...settings,
    };

    // Persist to localStorage
    localStorage.setItem('mock_user_settings', JSON.stringify(this.mockSettings));

    return { ...this.mockSettings };
  }

  async checkProfileComplete(): Promise<ProfileStatus> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));

    const settings = await this.getUserSettings();

    return {
      profile_complete: !!(settings.first_name && settings.last_name),
      has_emergency_contact: !!(settings.emergency_contact_name),
      has_address: !!(settings.address_street && settings.address_city),
    };
  }

  private getDefaultSettings(): UserSettings {
    // Return mock data for development
    return {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      phone: '555-0123',
      date_of_birth: '1990-01-15',
      gender: 'male',
      address_street: '123 Main St',
      address_line_2: 'Apt 4B',
      address_city: 'Kansas City',
      address_state: 'MO',
      address_zip: '64111',
      address_country: 'United States',
      emergency_contact_name: 'Jane Doe',
      emergency_contact_phone: '555-0124',
      emergency_contact_email: 'jane.doe@example.com',
      emergency_contact_relationship: 'spouse',
      has_volunteered_before: true,
      volunteer_availability: 'monthly',
      days_available: ['Monday', 'Wednesday', 'Friday'],
      communication_preferences: ['Email', 'SMS'],
    };
  }
}

export const mockUserSettingsRepository = new MockUserSettingsRepository();