/**
 * Contact Feature Types
 * Types for contact form submission and inquiry management
 */

/**
 * Contact form data matching backend schema
 * Maps to persons, addresses, and contact_inquiries tables
 */
export interface ContactFormData {
  // Person fields
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;

  // Address fields
  street: string;
  line_2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  address_type: 'persons_address'; // Required by backend - always 'persons_address' for contact forms

  // Contact inquiry fields
  preferred_contact_method: 'phone' | 'email' | 'text';
  best_time_to_contact: 'morning' | 'afternoon' | 'evening' | 'anytime' | 'weekdays_only' | 'weekends_only';
  message: string;
  consent_given: boolean;
}

/**
 * Frontend form values (camelCase for React Hook Form)
 */
export interface ContactFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  preferredContactMethod: 'phone' | 'email' | 'text';
  bestTimeToContact: string;
  message: string;
  consentToContact: boolean;
}

/**
 * API response from contact form submission
 */
export interface ContactSubmissionResponse {
  success: boolean;
  message: string;
  inquiry_id?: string;
}

/**
 * Contact Inquiry record (admin view)
 */
export interface ContactInquiry {
  id: string;
  person: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    date_of_birth: string | null;
    gender: 'male' | 'female' | null;
  };
  address: {
    id: string;
    address_type: 'ministry_location' | 'persons_address';
    street: string;
    line_2: string | null;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  preferred_contact_method: 'phone' | 'email' | 'text';
  best_time_to_contact: 'morning' | 'afternoon' | 'evening' | 'anytime' | 'weekdays_only' | 'weekends_only';
  message: string;
  status: 'new' | 'in_progress' | 'responded' | 'closed';
  consent_given: boolean;
  captcha_verified: boolean;
  notes: string | null;
  contacted_by: string | null;
  contacted_by_name: string | null;
  contacted_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Simplified inquiry for list views
 */
export interface ContactInquiryListItem {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  full_address: string;
  preferred_contact_method: 'phone' | 'email' | 'text';
  best_time_to_contact: string;
  message: string;
  status: 'new' | 'in_progress' | 'responded' | 'closed';
  contacted_by_name: string | null;
  contacted_at: string | null;
  created_at: string;
}

/**
 * Update inquiry request
 */
export interface UpdateInquiryRequest {
  status?: 'new' | 'in_progress' | 'responded' | 'closed';
  notes?: string;
  contacted_by?: string;
  contacted_at?: string;
}

/**
 * Respond to inquiry request
 */
export interface RespondInquiryRequest {
  notes?: string;
}
