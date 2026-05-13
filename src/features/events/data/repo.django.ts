/**
 * Django Events Repository
 * Implementation for Django REST API data operations
 */

import type { IEventsRepository, RepositoryError } from './repo.interface';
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
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoEventsRepository implements IEventsRepository {
  private apiUrl = apiUrl;

  // Event operations
  async listEvents(filters?: EventFilters): Promise<EventListResponse> {
    try {
      // Use public endpoint - no authentication required
      // Public endpoint only shows upcoming events
      const upcomingResponse = await fetch(`${this.apiUrl}/api/events/public/upcoming/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!upcomingResponse.ok) {
        throw new Error('Failed to fetch events');
      }

      const upcomingData = await upcomingResponse.json();

      console.log('[DjangoEventsRepo] Public upcoming response:', upcomingData);

      const upcomingEvents = upcomingData.data || [];

      console.log('[DjangoEventsRepo] Public events:', upcomingEvents.length);

      return {
        data: upcomingEvents,
        success: true,
        totalCount: upcomingEvents.length,
        hasMore: false,
        page: 1,
        totalPages: 1
      };
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  }

  async getEvent(id: string): Promise<EventResponse> {
    try {
      // Use public endpoint - no authentication required
      const response = await fetch(`${this.apiUrl}/api/events/public/${id}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Event not found', 'NOT_FOUND');
        }
        throw new Error(`Failed to fetch event: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: {...} }
      const data = responseData.data || responseData;

      return {
        data,
        success: true
      };
    } catch (error) {
      console.error('Error fetching event:', error);
      throw error;
    }
  }

  async getEventWithDetails(id: string): Promise<EventWithDetailsResponse> {
    try {
      // API endpoint GET /api/events/<event_id>/ returns event with registrations
      const response = await fetch(`${this.apiUrl}/api/events/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Event not found', 'NOT_FOUND');
        }
        throw new Error(`Failed to fetch event details: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: {...} }
      const data = responseData.data || responseData;

      return {
        data,
        success: true
      };
    } catch (error) {
      console.error('Error fetching event details:', error);
      throw error;
    }
  }

  async createEvent(data: CreateEventDTO): Promise<EventResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/events/create/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        if (response.status === 400) {
          const errorData = await response.json();
          throw new RepositoryError('Validation error', 'VALIDATION', errorData);
        }
        throw new Error(`Failed to create event: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: {...}, message: '...' }
      const eventData = responseData.data || responseData;

      return {
        data: eventData,
        success: true,
        message: responseData.message
      };
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  }

  async updateEvent(data: UpdateEventDTO): Promise<EventResponse> {
    try {
      const { id, ...updateData } = data;
      const response = await fetch(`${this.apiUrl}/api/events/${id}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Event not found', 'NOT_FOUND');
        }
        if (response.status === 400) {
          const errorData = await response.json();
          throw new RepositoryError('Validation error', 'VALIDATION', errorData);
        }
        throw new Error(`Failed to update event: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: {...}, message: '...' }
      const eventData = responseData.data || responseData;

      return {
        data: eventData,
        success: true,
        message: responseData.message
      };
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  }

  async deleteEvent(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/events/${id}/delete/`, {
        method: 'DELETE',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Event not found', 'NOT_FOUND');
        }
        throw new Error(`Failed to delete event: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', message: '...' }
      return {
        success: true,
        message: responseData.message || 'Event deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  }

  // Registration operations
  async listRegistrations(filters?: EventRegistrationFilters): Promise<EventRegistrationListResponse> {
    try {
      // If filtering by eventId, use the event-specific endpoint
      if (filters?.eventId) {
        const response = await fetch(`${this.apiUrl}/api/events/${filters.eventId}/registrations/`, {
          method: 'GET',
          headers: await getAuthHeaders()
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch registrations: ${response.statusText}`);
        }

        const responseData = await response.json();
        // API returns: { status: 'success', data: [...], count: N }
        const data = responseData.data || responseData;

        return {
          data: Array.isArray(data) ? data : [],
          success: true,
          totalCount: responseData.count || (Array.isArray(data) ? data.length : 0)
        };
      }

      // For general registration listing (not implemented in current API)
      // Return empty list for now
      return {
        data: [],
        success: true,
        totalCount: 0
      };
    } catch (error) {
      console.error('Error fetching registrations:', error);
      throw error;
    }
  }

  async getRegistration(id: string): Promise<EventRegistrationResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/event-registrations/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Registration not found', 'NOT_FOUND');
        }
        throw new Error(`Failed to fetch registration: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        data,
        success: true
      };
    } catch (error) {
      console.error('Error fetching registration:', error);
      throw error;
    }
  }

  async createRegistration(userId: string, data: CreateEventRegistrationDTO): Promise<EventRegistrationResponse> {
    try {
      // API endpoint: POST /api/events/register/
      const response = await fetch(`${this.apiUrl}/api/events/register/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          eventId: data.eventId,
          householdId: data.householdId || null,
          registeredForUserId: data.registeredForUserId || userId,
          registeredForHouseholdMemberId: data.registeredForHouseholdMemberId || null,
          status: data.status || 'registered',
          numberOfAttendees: data.numberOfAttendees || 1
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 400) {
          // Check for specific error messages
          if (errorData.message?.includes('full')) {
            throw new RepositoryError('Event is full', 'CONFLICT', errorData);
          }
          if (errorData.message?.includes('Already registered')) {
            throw new RepositoryError('Already registered for this event', 'CONFLICT', errorData);
          }
          throw new RepositoryError('Validation error', 'VALIDATION', errorData);
        }
        if (response.status === 404) {
          throw new RepositoryError('Event not found', 'NOT_FOUND');
        }
        throw new Error(`Failed to create registration: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: {...}, message: '...' }
      const registrationData = responseData.data || responseData;

      return {
        data: registrationData,
        success: true,
        message: responseData.message
      };
    } catch (error) {
      console.error('Error creating registration:', error);
      throw error;
    }
  }

  async updateRegistration(data: UpdateEventRegistrationDTO): Promise<EventRegistrationResponse> {
    try {
      const { id, ...updateData } = data;
      // Use the new /api/events/registrations/<id>/update/ endpoint
      const response = await fetch(`${this.apiUrl}/api/events/registrations/${id}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Registration not found', 'NOT_FOUND');
        }
        if (response.status === 400) {
          const errorData = await response.json();
          throw new RepositoryError('Validation error', 'VALIDATION', errorData);
        }
        throw new Error(`Failed to update registration: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: {...} }
      const registrationData = responseData.data || responseData;

      return {
        data: registrationData,
        success: true,
        message: responseData.message
      };
    } catch (error) {
      console.error('Error updating registration:', error);
      throw error;
    }
  }

  async cancelRegistration(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/event-registrations/${id}/cancel/`, {
        method: 'POST',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Registration not found', 'NOT_FOUND');
        }
        throw new Error(`Failed to cancel registration: ${response.statusText}`);
      }

      return {
        success: true,
        message: 'Registration cancelled successfully'
      };
    } catch (error) {
      console.error('Error cancelling registration:', error);
      throw error;
    }
  }

  async getUserRegistrations(userId: string): Promise<EventRegistrationListResponse> {
    try {
      // Use the new /api/events/my-registrations/ endpoint
      const response = await fetch(`${this.apiUrl}/api/events/my-registrations/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user registrations: ${response.statusText}`);
      }

      const responseData = await response.json();
      // API returns: { status: 'success', data: [...], count: N }
      const data = responseData.data || [];

      return {
        data,
        success: true,
        totalCount: responseData.count || data.length
      };
    } catch (error) {
      console.error('Error fetching user registrations:', error);
      throw error;
    }
  }

  async rescheduleRegistration(registrationId: string, newEventId: string): Promise<EventRegistrationResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/event-registrations/${registrationId}/reschedule/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          newEventId
        })
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Registration not found', 'NOT_FOUND');
        }
        if (response.status === 409) {
          throw new RepositoryError('Cannot reschedule to this event', 'CONFLICT');
        }
        throw new Error(`Failed to reschedule registration: ${response.statusText}`);
      }

      const responseData = await response.json();
      return {
        data: responseData,
        success: true
      };
    } catch (error) {
      console.error('Error rescheduling registration:', error);
      throw error;
    }
  }
}

// Fix the RepositoryError export
class RepositoryError extends Error {
  constructor(
    message: string,
    public code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UNAUTHORIZED' | 'UNKNOWN',
    public details?: any
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}