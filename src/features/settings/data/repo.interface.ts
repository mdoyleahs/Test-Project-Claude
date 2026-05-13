/**
 * Repository interface for user settings management.
 * Maps to exact database columns as defined in backend.
 */

export interface UserSettings {
  // Profile Tab - Person fields via profiles.person_id
  first_name: string;
  last_name: string;
  email: string; // Read-only from users.email
  phone: string;
  date_of_birth: string | null;
  gender: 'male' | 'female' | '';

  // Personal Info Tab - Address fields via profiles.address_id
  address_street: string;
  address_line_2: string;
  address_city: string;
  address_state: string;
  address_zip: string;
  address_country: string;

  // Personal Info Tab - Emergency Contact
  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_email: string;
  emergency_contact_relationship: 'spouse' | 'sibling' | 'child' | 'friend' | 'aunt' | 'uncle' | 'mother' | 'father' | 'pastor' | 'other' | '';

  // Volunteer Tab
  has_volunteered_before: boolean;
  volunteer_availability: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'never' | '';
  days_available: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
  communication_preferences: ('SMS' | 'Email' | 'Phone')[];
}

export interface ProfileStatus {
  profile_complete: boolean;
  has_emergency_contact: boolean;
  has_address: boolean;
}

export interface UserSettingsRepository {
  /**
   * Get the current user's settings
   */
  getUserSettings(): Promise<UserSettings>;

  /**
   * Update the current user's settings (partial update supported)
   */
  updateUserSettings(settings: Partial<UserSettings>): Promise<UserSettings>;

  /**
   * Check if the current user's profile is complete
   */
  checkProfileComplete(): Promise<ProfileStatus>;
}