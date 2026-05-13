/**
 * Authentication and User Types
 * Based on new normalized schema with person_contact
 */

// Enums matching database
export type AppRole = 'user' | 'super_admin' | 'developers';
export type UserLanguage = 'english' | 'spanish';
export type VolunteerAvailability = 'weekdays' | 'weekends' | 'evenings' | 'flexible';
export type HouseholdRelationship = 'spouse' | 'sibling' | 'child';
export type EmergencyContactRelationship = 
  | 'spouse' | 'sibling' | 'child' | 'friend' 
  | 'aunt' | 'uncle' | 'mother' | 'father' 
  | 'pastor' | 'other';

// Core person data (normalized)
export interface PersonContact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  created_at: string;
  updated_at: string;
}

// Address data
export interface Address {
  id: string;
  street: string;
  line_2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  created_at: string;
  updated_at: string;
}

// User profile (links auth to person)
export interface Profile {
  id: string; // Same as auth user id
  person_id: string;
  address_id?: string;
  preferred_language: UserLanguage;
  volunteer_availability?: VolunteerAvailability;
  has_volunteered_before: boolean;
  created_at: string;
  updated_at: string;
  // Joined data
  person?: PersonContact;
  address?: Address;
}

// User app role
export interface UserAppRole {
  id: string;
  user_id: string;
  role: AppRole;
  granted_by: string;
  granted_at: string;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
}

// Communication preferences
export interface UserCommunicationPreferences {
  id: string;
  user_id: string;
  email_preference: boolean;
  phone_preference: boolean;
  sms_preference: boolean;
  created_at: string;
  updated_at: string;
}

// Emergency contact
export interface EmergencyContact {
  id: string;
  user_id: string;
  person_id: string;
  relationship: EmergencyContactRelationship;
  created_at: string;
  updated_at: string;
  person?: PersonContact;
}

// Household member
export interface HouseholdMember {
  id: string;
  user_id: string;
  person_id: string;
  relationship: HouseholdRelationship;
  is_minor: boolean;
  created_at: string;
  updated_at: string;
  person?: PersonContact;
}

// Permission system types
export interface PermissionGroup {
  id: string;
  created_by: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppPage {
  id: string;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GroupPermission {
  id: string;
  group_id: string;
  page_id: string;
  enabled: boolean;
  can_read: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPermissionGroup {
  id: string;
  assigned_by: string;
  user_id: string;
  group_id: string;
  assigned_at: string;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  group?: PermissionGroup;
}

// Combined user data for the app
export interface User {
  id: string;
  email: string;
  profile?: Profile;
  app_role?: UserAppRole;
  permissions?: UserPermissionGroup[];
  communication_preferences?: UserCommunicationPreferences;
  // Direct access to joined data (flattened from profile)
  person?: PersonContact;
  address?: Address;
}

// Registration data
export interface RegistrationData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  date_of_birth?: string;
  address?: Omit<Address, 'id' | 'created_at' | 'updated_at'>;
  preferred_language?: UserLanguage;
}

// Auth-specific types for repository
export interface AuthUser {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: AppRole;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}