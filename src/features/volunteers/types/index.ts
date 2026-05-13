/**
 * Volunteer Domain Types (DTOs)
 * These types define the shape of data for the volunteers feature
 */

// Base types - Aligned with API
export interface VolunteerOpportunity {
  id: string;
  title: string;
  description: string;
  featured_image_id: string | null;
  featured_image_url?: string; // Added by serializer
  category: 'street_outreach' | 'pantry' | 'community_outreach' | 'mobile_food_distribution' | 'kidz' | 'adopt_a_block';
  location_id: string | null;
  location_name?: string; // Added by serializer
  minimum_age: number;
  is_transportation_required: boolean;
  contact_person: string | null;
  is_active: boolean;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface VolunteerOccurrence {
  id: string;
  opportunity_id: string;
  recurrence_rule_id: string | null;
  occurrence_datetime: string;
  end_datetime: string;
  timezone: string;
  max_volunteers: number;
  registered_count?: number; // Added by serializer
  is_cancelled: boolean;
  cancellation_reason: string | null;
  is_individually_modified: boolean;
  override_title: string | null;
  override_description: string | null;
  override_location_id: string | null;
  override_minimum_age: number | null;
  override_transportation_required: boolean | null;
  override_featured_image_id: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface VolunteerGroup {
  id: string;
  name: string;
  description: string;
  leaderId: string;
  createdDate: string;
  isActive: boolean;
  totalMembers: number;
  totalHours: number;
}

export interface VolunteerGroupMember {
  id: string;
  groupId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'member' | 'leader' | 'coordinator';
  status: 'invited' | 'accepted' | 'declined';
  joinedDate?: string;
  invitedDate: string;
  totalHours: number;
}

export interface VolunteerRegistration {
  id: string;
  occurrence_id: string;
  household_id: string | null;
  registered_by_user_id: string;
  registered_for_user_id: string | null;
  registered_for_household_member_id: string | null;
  registered_date: string;
  status: 'registered' | 'attended' | 'no_show' | 'cancelled';
  hours_served: number | null;
  check_in_time: string | null;
  check_out_time: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface VolunteerMetrics {
  totalHours: number;
  opportunitiesCompleted: number;
  upcomingOpportunities: number;
  impactScore: number;
  lastVolunteeredDate?: string;
  favoriteAreas: string[];
}

// Create DTOs
export interface CreateVolunteerOpportunityDTO {
  title: string;
  category: 'street_outreach' | 'pantry' | 'community_outreach' | 'mobile_food_distribution' | 'kidz' | 'adopt_a_block';
  description?: string;
  featured_image_id?: string;
  location_id?: string;
  minimum_age?: number;
  is_transportation_required?: boolean;
  contact_person?: string;
  is_active?: boolean;
}

export interface CreateVolunteerRegistrationDTO {
  occurrence_id: string;
  registered_by_user_id: string;
  registered_for_user_id?: string;
  registered_for_household_member_id?: string;
  household_id?: string;
  status?: 'registered' | 'attended' | 'no_show' | 'cancelled';
}

export interface CreateVolunteerGroupDTO {
  name: string;
  description: string;
  leaderId: string;
}

// Update DTOs
export interface UpdateVolunteerOpportunityDTO {
  id: string;
  title?: string;
  description?: string;
  featured_image_id?: string;
  category?: 'street_outreach' | 'pantry' | 'community_outreach' | 'mobile_food_distribution' | 'kidz' | 'adopt_a_block';
  location_id?: string;
  minimum_age?: number;
  is_transportation_required?: boolean;
  contact_person?: string;
  is_active?: boolean;
  updated_by?: string;
}

export interface UpdateVolunteerRegistrationDTO {
  id: string;
  status?: 'registered' | 'attended' | 'no_show' | 'cancelled';
  hours_served?: number;
  check_in_time?: string;
  check_out_time?: string;
  updated_by?: string;
}

// Filter DTOs
export interface VolunteerOpportunityFilters {
  category?: 'street_outreach' | 'pantry' | 'community_outreach' | 'mobile_food_distribution' | 'kidz' | 'adopt_a_block';
  is_active?: boolean;
  search?: string;
}

export interface VolunteerRegistrationFilters {
  occurrence_id?: string;
  user_id?: string;
  status?: 'registered' | 'attended' | 'no_show' | 'cancelled';
}

// Response types - Aligned with Django API
export interface VolunteerOpportunityResponse {
  status: 'success' | 'error';
  data: VolunteerOpportunity;
  message?: string;
}

export interface VolunteerOpportunityListResponse {
  status: 'success' | 'error';
  data: VolunteerOpportunity[];
  count: number;
  message?: string;
}

export interface VolunteerOccurrenceResponse {
  status: 'success' | 'error';
  data: VolunteerOccurrence;
  message?: string;
}

export interface VolunteerOccurrenceListResponse {
  status: 'success' | 'error';
  data: VolunteerOccurrence[];
  count: number;
  message?: string;
}

export interface VolunteerRegistrationResponse {
  status: 'success' | 'error';
  data: VolunteerRegistration;
  message?: string;
}

export interface VolunteerRegistrationListResponse {
  status: 'success' | 'error';
  data: VolunteerRegistration[];
  count: number;
  message?: string;
}

export interface VolunteerGroupResponse {
  data: VolunteerGroup;
  success: boolean;
  message?: string;
}

export interface VolunteerGroupListResponse {
  data: VolunteerGroup[];
  success: boolean;
  message?: string;
  totalCount?: number;
}