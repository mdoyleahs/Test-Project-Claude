/**
 * Events Repository Interface
 * Defines the contract for data operations
 */

import type {
  Event,
  EventWithDetails,
  EventRegistration,
  CreateEventDTO,
  CreateEventRegistrationDTO,
  UpdateEventDTO,
  UpdateEventRegistrationDTO,
  EventFilters,
  EventRegistrationFilters,
  EventResponse,
  EventWithDetailsResponse,
  EventListResponse,
  EventRegistrationResponse,
  EventRegistrationListResponse
} from '../types';

export interface IEventsRepository {
  // Event operations
  listEvents(filters?: EventFilters): Promise<EventListResponse>;
  getEvent(id: string): Promise<EventResponse>;
  getEventWithDetails(id: string): Promise<EventWithDetailsResponse>;
  createEvent(data: CreateEventDTO): Promise<EventResponse>;
  updateEvent(data: UpdateEventDTO): Promise<EventResponse>;
  deleteEvent(id: string): Promise<{ success: boolean; message?: string }>;
  
  // Registration operations
  listRegistrations(filters?: EventRegistrationFilters): Promise<EventRegistrationListResponse>;
  getRegistration(id: string): Promise<EventRegistrationResponse>;
  createRegistration(userId: string, data: CreateEventRegistrationDTO): Promise<EventRegistrationResponse>;
  updateRegistration(data: UpdateEventRegistrationDTO): Promise<EventRegistrationResponse>;
  cancelRegistration(id: string): Promise<{ success: boolean; message?: string }>;
  getUserRegistrations(userId: string): Promise<EventRegistrationListResponse>;
  rescheduleRegistration(registrationId: string, newEventId: string): Promise<EventRegistrationResponse>;
}

export class RepositoryError extends Error {
  constructor(
    message: string,
    public code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UNAUTHORIZED' | 'UNKNOWN',
    public details?: any
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}