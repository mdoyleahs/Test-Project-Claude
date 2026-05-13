/**
 * User Management Types
 * Matches the backend Django API schema exactly
 * Based on /backend/apps/users/API_DOCUMENTATION.md
 */

// ============================================================================
// User Types (matches Django User model)
// ============================================================================

export interface User {
  id: string;
  email: string;
  full_name: string;
  email_verified: boolean;
  household_id: string | null;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  is_deleted: boolean;
  deleted_at: string | null;
  deletion_reason: string | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
  profile?: UserProfile | null;
}

export interface UserListItem {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  is_deleted: boolean;
  deleted_at: string | null;
  deletion_reason: string | null;
  email_verified: boolean;
  created_at: string;
}

// ============================================================================
// Profile Types
// ============================================================================

export interface Person {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  address_type: 'ministry_location' | 'persons_address' | null;
  street: string;
  line_2: string | null;
  city: string;
  state: string;
  zip: string;
  country: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  person_id: string;
  address_id: string | null;
  person: Person;
  address: Address | null;
  preferred_language: 'english' | 'spanish';
  volunteer_availability: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'never' | null;
  has_volunteered_before: boolean;
  profile_complete: boolean;
  days_available: string[]; // array of day_of_week
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Role Types
// ============================================================================

export interface Role {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  role: Role;
  assigned_by: string | null;
  assigned_at: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Emergency Contact Types
// ============================================================================

export interface EmergencyContact {
  id: string;
  person_id: string;
  person: Person;
  relationship: 'spouse' | 'sibling' | 'child' | 'friend' | 'aunt' | 'uncle' | 'mother' | 'father' | 'pastor' | 'other';
  other_relationship_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserEmergencyContact {
  id: string;
  user_id: string;
  emergency_contact_id: string;
  emergency_contact: EmergencyContact;
  priority: number;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Communication Preferences Types
// ============================================================================

export interface CommunicationPreference {
  id: string;
  user_id: string;
  email_enabled: boolean;
  sms_enabled: boolean;
  phone_enabled: boolean;
  newsletter_enabled: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// DTO Types for API calls
// ============================================================================

export interface CreateUserDTO {
  email: string;
  password: string;
  first_name?: string;  // Will be set via person update after user creation
  last_name?: string;   // Will be set via person update after user creation
  household_id?: string;
  is_active?: boolean;
  is_staff?: boolean;
}

export interface UpdateUserDTO {
  id: string;
  email?: string;
  first_name?: string;  // Will be set via person update
  last_name?: string;   // Will be set via person update
  email_verified?: boolean;
  household_id?: string;
  is_active?: boolean;
  is_staff?: boolean;
  is_superuser?: boolean;
}

export interface UpdateProfileDTO {
  id: string;
  address_id?: string;
  preferred_language?: 'english' | 'spanish';
  volunteer_availability?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'never';
  has_volunteered_before?: boolean;
  profile_complete?: boolean;
  days_available?: string[];
}

export interface UpdatePersonDTO {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female';
}

export interface UpdateCommunicationPreferencesDTO {
  id: string;
  email_enabled?: boolean;
  sms_enabled?: boolean;
  phone_enabled?: boolean;
  newsletter_enabled?: boolean;
}

export interface CreateUserRoleDTO {
  user_id: string;
  role_id: string;
  assigned_by?: string;
  is_active?: boolean;
}

export interface UpdateUserRoleDTO {
  id: string;
  is_active?: boolean;
}

// ============================================================================
// Filter Types
// ============================================================================

export interface UserFilters {
  is_active?: boolean;
  is_staff?: boolean;
  is_deleted?: boolean;
  search?: string;
}
