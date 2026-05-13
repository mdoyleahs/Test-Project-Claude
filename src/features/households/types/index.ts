/**
 * Household Management Types
 */

export type Gender = 'male' | 'female';

export type HouseholdRelationship = 'spouse' | 'child';

export interface Person {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: Gender;
  created_at: string;
  updated_at: string;
}

export interface Household {
  id: string;
  name?: string;
  primary_contact_user_id: string;
  primary_contact_email: string;
  member_count: number;
  created_at: string;
  updated_at: string;
}

export interface HouseholdMember {
  id: string;
  user_id: string;
  user_email: string;
  person_id: string;
  person_name: string;
  household_id: string;
  household_name?: string;
  relationship: HouseholdRelationship;
  is_minor: boolean;
  waiver_completed: boolean;
  created_at: string;
  updated_at: string;
  // Inline person data for easier access
  person?: Person;
}

export interface CreateHouseholdMemberRequest {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: Gender;
  relationship: HouseholdRelationship;
  is_minor: boolean;
}

export interface CreateSpouseRequest {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: Gender;
}

export interface CreateChildRequest {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: Gender;
}
