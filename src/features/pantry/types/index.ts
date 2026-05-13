/**
 * Pantry Domain Types (DTOs)
 * These types define the shape of data for the pantry feature
 */

export interface PantryService {
  id: string;
  name: string;
  type: 'food' | 'clothing' | 'household';
  description: string;
  location: string;
  address: string;
  availableDays: string[]; // ['monday', 'wednesday', 'friday']
  timeSlots: TimeSlot[];
  requirements: string[];
  maxParticipantsPerSlot: number;
  isActive: boolean;
  contactPerson: string;
  contactPhone: string;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  maxParticipants: number;
  currentParticipants: number;
}

export interface PantryRegistration {
  id: string;
  userId: string;
  serviceId: string;
  appointmentDate: string;
  timeSlotId: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  registeredDate: string;
  householdSize: number;
  specialRequests?: string;
  notes?: string;
  itemsReceived?: PantryItem[];
  checkInTime?: string;
  checkOutTime?: string;
}

export interface PantryItem {
  category: string;
  items: string[];
  quantity: number;
  unit: string;
}

export interface PantryMetrics {
  totalVisits: number;
  totalItemsReceived: number;
  familiesServed: number;
  individualsServed: number;
  lastVisitDate: string;
  nextAppointment?: PantryRegistration;
  frequentCategories: string[];
  averageHouseholdSize: number;
}

export interface PantryInventory {
  id: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  expirationDate?: string;
  donatedBy?: string;
  dateReceived: string;
  minimumStock: number;
  isAvailable: boolean;
}

// Pantry service filters for searching/filtering
export interface PantryServiceFilter {
  type?: 'food' | 'clothing' | 'household';
  location?: string;
  date?: string;
  isActive?: boolean;
}

// Registration request for pantry services
export interface PantryRegistrationRequest {
  serviceId: string;
  appointmentDate: string;
  timeSlotId: string;
  householdSize: number;
  specialRequests?: string;
}

// Response types
export interface PantryServiceResponse {
  data: PantryService;
  success: boolean;
  message?: string;
}

export interface PantryServiceListResponse {
  data: PantryService[];
  success: boolean;
  message?: string;
  totalCount?: number;
}

export interface PantryRegistrationResponse {
  data: PantryRegistration;
  success: boolean;
  message?: string;
}

export interface PantryRegistrationListResponse {
  data: PantryRegistration[];
  success: boolean;
  message?: string;
  totalCount?: number;
}

export interface PantryInventoryResponse {
  data: PantryInventory;
  success: boolean;
  message?: string;
}

export interface PantryInventoryListResponse {
  data: PantryInventory[];
  success: boolean;
  message?: string;
  totalCount?: number;
}