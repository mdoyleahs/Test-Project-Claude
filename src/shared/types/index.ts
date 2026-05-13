
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: {
    street: string;
    addressLine2?: string;
    city: string;
    state: string;
    zip: string;
    country?: string;
  };
  preferredLanguage: string;
  emergencyContact: {
    name: string;
    email?: string;
    phone: string;
    relationship: string;
  };
  volunteerAvailability: string[];
  volunteerFrequency?: string;
  languagesSpoken?: string[];
  communicationPreferences?: string[];
  hasVolunteeredBefore?: string;
  waiverSignature?: string;
  // Nested structure from Django API
  profile?: {
    preferred_language?: string;
    profile_complete?: boolean;
    person?: {
      first_name?: string;
      last_name?: string;
      phone?: string;
      date_of_birth?: string;
      gender?: string;
    };
    address?: {
      street?: string;
      line_2?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
    };
  };
  role: 'user' | 'admin' | 'pending_user';
  waiverSigned?: boolean;
  waiverSignedDate?: string;
  waiverExpiration?: string;
}

export interface ServiceListing {
  id: string;
  title: string;
  type: 'food' | 'clothing' | 'volunteer';
  description: string;
  location: string;
  date: string;
  time: string;
  capacity: number;
  currentRegistrations: number;
  requirements: string[];
  openDate: string;
  closeDate: string;
  isActive: boolean;
  recurrence?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  serviceId: string;
  notes: string;
  transportationRequired: boolean;
  status: 'registered' | 'attended' | 'no-show' | 'cancelled';
  itemsDistributed?: {
    type: string;
    quantity: number;
    units: string;
  }[];
  hoursServed?: number;
  checkInTime?: string;
  checkOutTime?: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  maxAttendees: number;
  currentAttendees: number;
  image: string;
  location: string;
  category: 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer';
}

export interface HouseholdMember {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female';
  email?: string;
  relationship: 'spouse' | 'child' | 'other';
  isMinor: boolean;
}
