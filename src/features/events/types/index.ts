/**
 * Events Domain Types (DTOs)
 * These types define the shape of data for the events feature
 */

// Base event interface - matches Django EventSerializer exactly
export interface Event {
  id: string;
  title: string;
  description: string | null;
  eventDate: string; // format: YYYY-MM-DD
  startTime: string; // format: HH:MM
  endTime: string; // format: HH:MM
  maxAttendees: number;
  currentAttendees: number; // calculated from registrations
  spotsRemaining: number; // calculated
  isFull: boolean; // calculated
  isPast: boolean; // calculated
  featuredImageId: string | null;
  image: string | null; // full blob URL from image_library
  location: string; // location name (computed from locations table)
  locationId: string | null; // write-only
  category: 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer';
  contactPerson: string | null; // contact person name
  contactPersonId: string | null; // write-only
  isActive: boolean;
  createdAt: string; // format: YYYY-MM-DD
}

// Extended event with details
export interface EventWithDetails extends Event {
  address: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  requirements: string[];
  ageRestrictions?: string;
  cost?: number;
  cancellationPolicy: string;
}

// Event registration (matches API schema)
export interface EventRegistration {
  id: string;
  eventId: string;
  householdId: string | null;
  registeredByUserId: string;
  registeredByUserName?: string | null;
  registeredForUserId: string | null;
  registeredForUserName?: string | null;
  registeredForHouseholdMemberId: string | null;
  registeredDate: string;
  status: 'registered' | 'attended' | 'cancelled' | 'no_show';
  numberOfAttendees: number;
  checkInTime: string | null;
  checkOutTime: string | null;
  event: Event; // Full event object included in registration response
  createdAt?: Date;
  updatedAt?: Date;
  // Legacy fields for compatibility
  userId?: string;
  emergencyContact?: string | null;
}

// Create DTOs
export interface CreateEventDTO {
  title: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  maxAttendees: number;
  featuredImageId: string | null;
  locationId: string | null;
  category: 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer';
  contactPersonId: string | null;
  isActive: boolean;
}

export interface CreateEventRegistrationDTO {
  eventId: string;
  householdId?: string | null;
  registeredForUserId?: string | null;
  registeredForHouseholdMemberId?: string | null;
  status?: 'registered' | 'attended' | 'cancelled' | 'no_show';
  // Legacy fields for compatibility
  numberOfAttendees?: number;
  emergencyContact?: string | null;
}

// Update DTOs
export interface UpdateEventDTO {
  id: string;
  title?: string;
  description?: string;
  eventDate?: string;
  startTime?: string;
  endTime?: string;
  maxAttendees?: number;
  featuredImageId?: string | null;
  locationId?: string | null;
  category?: 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer';
  contactPersonId?: string | null;
  isActive?: boolean;
}

export interface UpdateEventRegistrationDTO {
  id: string;
  status?: 'registered' | 'attended' | 'cancelled' | 'no_show';
  numberOfAttendees?: number;
  specialRequests?: string;
  checkInTime?: string;
  checkOutTime?: string;
  notes?: string;
}

// List/Filter DTOs
export interface EventFilters {
  category?: 'all' | 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer';
  searchTerm?: string;
  dateFrom?: Date;
  dateTo?: Date;
  hasAvailableSpots?: boolean;
  limit?: number;
  offset?: number;
  orderBy?: 'date' | 'title' | 'createdAt';
  orderDirection?: 'asc' | 'desc';
}

export interface EventRegistrationFilters {
  userId?: string;
  eventId?: string;
  status?: 'registered' | 'attended' | 'cancelled' | 'no_show';
  limit?: number;
  offset?: number;
}

// Response types
export interface EventResponse {
  data: Event;
  success: boolean;
  message?: string;
}

export interface EventWithDetailsResponse {
  data: EventWithDetails;
  success: boolean;
  message?: string;
}

export interface EventListResponse {
  data: Event[];
  success: boolean;
  message?: string;
  totalCount?: number;
  hasMore?: boolean;
  page?: number;
  totalPages?: number;
}

export interface EventRegistrationResponse {
  data: EventRegistration;
  success: boolean;
  message?: string;
}

export interface EventRegistrationListResponse {
  data: EventRegistration[];
  success: boolean;
  message?: string;
  totalCount?: number;
}

// Default values
export const DEFAULT_PAGE_SIZE = 12;
export const DEFAULT_EVENT_CATEGORY: Event['category'] = 'community';