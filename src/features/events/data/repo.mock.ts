/**
 * Mock Repository Implementation for Events
 * In-memory implementation for development and testing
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
  EventRegistrationListResponse,
  DEFAULT_PAGE_SIZE
} from '../types';
import type { IEventsRepository } from './repo.interface';
import { RepositoryError } from './repo.interface';

export class MockEventsRepository implements IEventsRepository {
  private events: Map<string, EventWithDetails> = new Map();
  private registrations: Map<string, EventRegistration> = new Map();
  private nextEventId = 7;
  private nextRegistrationId = 1;

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    // Add sample events with realistic data
    const sampleEvents: EventWithDetails[] = [
      {
        id: '1',
        title: 'Back to School Supply Drive',
        description: 'Join us for our annual back to school event where we provide essential school supplies to children in need. Help us ensure every child starts the school year prepared and confident.',
        eventDate: '2024-08-20',
        startTime: '10:00',
        endTime: '14:00',
        maxAttendees: 200,
        currentAttendees: 85,
        spotsRemaining: 115,
        isFull: false,
        isPast: false,
        featuredImageId: null,
        locationId: null,
        category: 'educational',
        contactPersonId: null,
        isActive: true,
        registered: 85,
        address: '3161 Gillham Rd, Kansas City, MO 64109',
        contactPerson: 'Sarah Johnson',
        contactPhone: '(816) 555-0100',
        contactEmail: 'events@kcdreamcenter.org',
        requirements: ['Photo ID required', 'Children must be present'],
        ageRestrictions: 'All ages welcome',
        cost: 0,
        cancellationPolicy: 'Free cancellation up to 24 hours before event',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: '2',
        title: 'Community Thanksgiving Feast',
        description: 'Celebrate Thanksgiving with our community! Enjoy a traditional meal, live music, and fellowship. No one should spend the holidays alone.',
        eventDate: '2024-11-23',
        startTime: '12:00',
        endTime: '15:00',
        maxAttendees: 500,
        currentAttendees: 234,
        spotsRemaining: 266,
        isFull: false,
        isPast: false,
        featuredImageId: null,
        locationId: null,
        category: 'holiday',
        contactPersonId: null,
        isActive: true,
        registered: 234,
        address: '3161 Gillham Rd, Kansas City, MO 64109',
        contactPerson: 'Michael Brown',
        contactPhone: '(816) 555-0101',
        contactEmail: 'events@kcdreamcenter.org',
        requirements: [],
        ageRestrictions: 'All ages welcome',
        cost: 0,
        cancellationPolicy: 'Please cancel if unable to attend so others may join',
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-01-20')
      },
      {
        id: '3',
        title: 'Youth Basketball Tournament',
        description: 'Annual youth basketball tournament for ages 10-17. Teams compete in age-appropriate brackets with prizes for winners and participants.',
        eventDate: '2024-07-15',
        startTime: '09:00',
        endTime: '17:00',
        maxAttendees: 150,
        currentAttendees: 142,
        spotsRemaining: 8,
        isFull: false,
        isPast: false,
        featuredImageId: null,
        locationId: null,
        category: 'sports',
        contactPersonId: null,
        isActive: true,
        registered: 142,
        address: '123 Sports Ave, Kansas City, MO 64111',
        contactPerson: 'Coach Williams',
        contactPhone: '(816) 555-0102',
        contactEmail: 'sports@kcdreamcenter.org',
        requirements: ['Signed waiver required', 'Athletic shoes required'],
        ageRestrictions: 'Ages 10-17 only',
        cost: 25,
        cancellationPolicy: 'Full refund if cancelled 48 hours before event',
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-02-01')
      },
      {
        id: '4',
        title: 'Volunteer Orientation',
        description: 'New volunteer orientation session. Learn about our mission, volunteer opportunities, and how you can make a difference in our community.',
        eventDate: '2024-06-30',
        startTime: '18:00',
        endTime: '20:00',
        maxAttendees: 50,
        currentAttendees: 23,
        spotsRemaining: 27,
        isFull: false,
        isPast: false,
        featuredImageId: null,
        locationId: null,
        category: 'volunteer',
        contactPersonId: null,
        isActive: true,
        registered: 23,
        address: '3161 Gillham Rd, Kansas City, MO 64109',
        contactPerson: 'Lisa Anderson',
        contactPhone: '(816) 555-0103',
        contactEmail: 'volunteer@kcdreamcenter.org',
        requirements: ['Background check required', 'Must be 18 or older'],
        ageRestrictions: '18 and older',
        cost: 0,
        cancellationPolicy: 'Please notify us if unable to attend',
        createdAt: new Date('2024-02-10'),
        updatedAt: new Date('2024-02-10')
      },
      {
        id: '5',
        title: 'Summer Block Party',
        description: 'Join us for our annual summer block party! Free food, games, music, and fun for the whole family. Build connections with your neighbors.',
        eventDate: '2024-08-03',
        startTime: '16:00',
        endTime: '20:00',
        maxAttendees: 1000,
        currentAttendees: 456,
        spotsRemaining: 544,
        isFull: false,
        isPast: false,
        featuredImageId: null,
        locationId: null,
        category: 'community',
        contactPersonId: null,
        isActive: true,
        registered: 456,
        address: 'Gillham Park, Kansas City, MO',
        contactPerson: 'Event Team',
        contactPhone: '(816) 555-0100',
        contactEmail: 'events@kcdreamcenter.org',
        requirements: [],
        ageRestrictions: 'All ages welcome',
        cost: 0,
        cancellationPolicy: 'Rain or shine event',
        createdAt: new Date('2024-03-01'),
        updatedAt: new Date('2024-03-01')
      },
      {
        id: '6',
        title: 'Financial Literacy Workshop',
        description: 'Learn essential financial skills including budgeting, saving, credit management, and investment basics. Free workshop with materials provided.',
        eventDate: '2024-07-20',
        startTime: '10:00',
        endTime: '12:00',
        maxAttendees: 30,
        currentAttendees: 18,
        spotsRemaining: 12,
        isFull: false,
        isPast: false,
        featuredImageId: null,
        locationId: null,
        category: 'educational',
        contactPersonId: null,
        isActive: true,
        registered: 18,
        address: '3161 Gillham Rd, Kansas City, MO 64109',
        contactPerson: 'David Chen',
        contactPhone: '(816) 555-0104',
        contactEmail: 'education@kcdreamcenter.org',
        requirements: ['Bring calculator if available'],
        ageRestrictions: '16 and older',
        cost: 0,
        cancellationPolicy: 'Please cancel to allow others to attend',
        createdAt: new Date('2024-03-15'),
        updatedAt: new Date('2024-03-15')
      }
    ];

    sampleEvents.forEach(event => this.events.set(event.id, event));
    
    // Add some sample registrations
    const sampleRegistrations: EventRegistration[] = [
      {
        id: 'reg-1',
        userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        eventId: '1',
        registeredDate: '2024-06-01',
        status: 'registered',
        numberOfAttendees: 2,
        emergencyContact: null,
        checkInTime: null,
        checkOutTime: null,
        createdAt: new Date('2024-06-01'),
        updatedAt: new Date('2024-06-01')
      },
      {
        id: 'reg-2',
        userId: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
        eventId: '4',
        registeredDate: '2024-06-15',
        status: 'registered',
        numberOfAttendees: 1,
        emergencyContact: null,
        checkInTime: null,
        checkOutTime: null,
        createdAt: new Date('2024-06-15'),
        updatedAt: new Date('2024-06-15')
      }
    ];
    
    sampleRegistrations.forEach(reg => this.registrations.set(reg.id, reg));
    this.nextRegistrationId = 3;
  }

  private async delay(ms: number = 100): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Event operations
  async listEvents(filters?: EventFilters): Promise<EventListResponse> {
    await this.delay();
    
    let events = Array.from(this.events.values());
    
    // Apply filters
    if (filters) {
      if (filters.category && filters.category !== 'all') {
        events = events.filter(event => event.category === filters.category);
      }
      
      if (filters.searchTerm) {
        const term = filters.searchTerm.toLowerCase();
        events = events.filter(event =>
          event.title.toLowerCase().includes(term) ||
          event.description.toLowerCase().includes(term)
        );
      }
      
      if (filters.hasAvailableSpots) {
        events = events.filter(event => event.currentAttendees < event.maxAttendees);
      }
      
      if (filters.dateFrom) {
        events = events.filter(event => new Date(event.eventDate) >= filters.dateFrom!);
      }

      if (filters.dateTo) {
        events = events.filter(event => new Date(event.eventDate) <= filters.dateTo!);
      }
      
      // Sorting
      const orderBy = filters.orderBy || 'date';
      const orderDirection = filters.orderDirection || 'asc';
      
      events.sort((a, b) => {
        let aVal: any;
        let bVal: any;

        switch (orderBy) {
          case 'date':
            aVal = new Date(a.eventDate);
            bVal = new Date(b.eventDate);
            break;
          case 'title':
            aVal = a.title;
            bVal = b.title;
            break;
          case 'createdAt':
            aVal = a.createdAt;
            bVal = b.createdAt;
            break;
          default:
            aVal = new Date(a.eventDate);
            bVal = new Date(b.eventDate);
        }
        
        if (aVal < bVal) return orderDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return orderDirection === 'asc' ? 1 : -1;
        return 0;
      });
      
      // Pagination
      const limit = filters.limit || 12;
      const offset = filters.offset || 0;
      const totalCount = events.length;
      const totalPages = Math.ceil(totalCount / limit);
      const page = Math.floor(offset / limit) + 1;
      
      events = events.slice(offset, offset + limit);
      
      return {
        data: events,
        success: true,
        totalCount,
        hasMore: offset + limit < totalCount,
        page,
        totalPages
      };
    }
    
    return {
      data: events,
      success: true,
      totalCount: events.length,
      hasMore: false,
      page: 1,
      totalPages: 1
    };
  }

  async getEvent(id: string): Promise<EventResponse> {
    await this.delay();
    
    const event = this.events.get(id);
    if (!event) {
      throw new RepositoryError(`Event with id ${id} not found`, 'NOT_FOUND');
    }
    
    return { data: event, success: true };
  }

  async getEventWithDetails(id: string): Promise<EventWithDetailsResponse> {
    await this.delay();
    
    const event = this.events.get(id);
    if (!event) {
      throw new RepositoryError(`Event with id ${id} not found`, 'NOT_FOUND');
    }
    
    return { data: event, success: true };
  }

  async createEvent(data: CreateEventDTO): Promise<EventResponse> {
    await this.delay();
    
    const newEvent: EventWithDetails = {
      id: String(this.nextEventId++),
      ...data,
      currentAttendees: 0,
      createdBy: 'current-user',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.events.set(newEvent.id, newEvent);
    return { data: newEvent, success: true, message: 'Event created successfully' };
  }

  async updateEvent(data: UpdateEventDTO): Promise<EventResponse> {
    await this.delay();
    
    const event = this.events.get(data.id);
    if (!event) {
      throw new RepositoryError(`Event with id ${data.id} not found`, 'NOT_FOUND');
    }
    
    const updatedEvent = {
      ...event,
      ...data,
      updatedAt: new Date()
    };
    
    this.events.set(data.id, updatedEvent);
    return { data: updatedEvent, success: true, message: 'Event updated successfully' };
  }

  async deleteEvent(id: string): Promise<{ success: boolean; message?: string }> {
    await this.delay();
    
    if (!this.events.has(id)) {
      throw new RepositoryError(`Event with id ${id} not found`, 'NOT_FOUND');
    }
    
    this.events.delete(id);
    return { success: true, message: 'Event deleted successfully' };
  }

  // Registration operations
  async listRegistrations(filters?: EventRegistrationFilters): Promise<EventRegistrationListResponse> {
    await this.delay();
    
    let registrations = Array.from(this.registrations.values());
    
    if (filters) {
      if (filters.userId) {
        registrations = registrations.filter(reg => reg.userId === filters.userId);
      }
      
      if (filters.eventId) {
        registrations = registrations.filter(reg => reg.eventId === filters.eventId);
      }
      
      if (filters.status) {
        registrations = registrations.filter(reg => reg.status === filters.status);
      }
    }
    
    return {
      data: registrations,
      success: true,
      totalCount: registrations.length
    };
  }

  async getRegistration(id: string): Promise<EventRegistrationResponse> {
    await this.delay();
    
    const registration = this.registrations.get(id);
    if (!registration) {
      throw new RepositoryError(`Registration with id ${id} not found`, 'NOT_FOUND');
    }
    
    return { data: registration, success: true };
  }

  async createRegistration(userId: string, data: CreateEventRegistrationDTO): Promise<EventRegistrationResponse> {
    await this.delay();
    
    // Check if event exists and has space
    const event = this.events.get(data.eventId);
    if (!event) {
      throw new RepositoryError(`Event with id ${data.eventId} not found`, 'NOT_FOUND');
    }
    
    if (event.currentAttendees + data.numberOfAttendees > event.maxAttendees) {
      throw new RepositoryError('Not enough spots available', 'VALIDATION');
    }
    
    const newRegistration: EventRegistration = {
      id: `reg-${this.nextRegistrationId++}`,
      userId,
      eventId: data.eventId,
      registeredDate: new Date().toISOString().split('T')[0],
      status: 'registered',
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Update event attendee count
    event.currentAttendees += data.numberOfAttendees;
    this.events.set(event.id, event);
    
    this.registrations.set(newRegistration.id, newRegistration);
    return { data: newRegistration, success: true, message: 'Registration successful' };
  }

  async updateRegistration(data: UpdateEventRegistrationDTO): Promise<EventRegistrationResponse> {
    await this.delay();
    
    const registration = this.registrations.get(data.id);
    if (!registration) {
      throw new RepositoryError(`Registration with id ${data.id} not found`, 'NOT_FOUND');
    }
    
    const updatedRegistration = {
      ...registration,
      ...data,
      updatedAt: new Date()
    };
    
    this.registrations.set(data.id, updatedRegistration);
    return { data: updatedRegistration, success: true, message: 'Registration updated' };
  }

  async cancelRegistration(id: string): Promise<{ success: boolean; message?: string }> {
    await this.delay();
    
    const registration = this.registrations.get(id);
    if (!registration) {
      throw new RepositoryError(`Registration with id ${id} not found`, 'NOT_FOUND');
    }
    
    // Update event attendee count
    const event = this.events.get(registration.eventId);
    if (event) {
      event.currentAttendees = Math.max(0, event.currentAttendees - registration.numberOfAttendees);
      this.events.set(event.id, event);
    }
    
    registration.status = 'cancelled';
    registration.updatedAt = new Date();
    this.registrations.set(id, registration);
    
    return { success: true, message: 'Registration cancelled successfully' };
  }

  async getUserRegistrations(userId: string): Promise<EventRegistrationListResponse> {
    await this.delay();
    
    const userRegistrations = Array.from(this.registrations.values())
      .filter(reg => reg.userId === userId);
    
    return {
      data: userRegistrations,
      success: true,
      totalCount: userRegistrations.length
    };
  }

  async rescheduleRegistration(registrationId: string, newEventId: string): Promise<EventRegistrationResponse> {
    await this.delay();
    
    const registration = this.registrations.get(registrationId);
    if (!registration) {
      throw new RepositoryError(`Registration with id ${registrationId} not found`, 'NOT_FOUND');
    }
    
    const newEvent = this.events.get(newEventId);
    if (!newEvent) {
      throw new RepositoryError(`Event with id ${newEventId} not found`, 'NOT_FOUND');
    }
    
    if (newEvent.currentAttendees + registration.numberOfAttendees > newEvent.maxAttendees) {
      throw new RepositoryError('Not enough spots available in new event', 'VALIDATION');
    }
    
    // Update old event attendee count
    const oldEvent = this.events.get(registration.eventId);
    if (oldEvent) {
      oldEvent.currentAttendees = Math.max(0, oldEvent.currentAttendees - registration.numberOfAttendees);
      this.events.set(oldEvent.id, oldEvent);
    }
    
    // Update new event attendee count
    newEvent.currentAttendees += registration.numberOfAttendees;
    this.events.set(newEvent.id, newEvent);
    
    // Update registration
    registration.eventId = newEventId;
    registration.updatedAt = new Date();
    this.registrations.set(registrationId, registration);
    
    return { data: registration, success: true, message: 'Registration rescheduled successfully' };
  }
}