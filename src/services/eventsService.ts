import { Event, EventRegistration, EventWithDetails } from '@/types/events';
import { handleServiceError, PaginationOptions, PaginatedResponse } from './index';
import { getDataSource } from './config';
import { mockEventsServiceImpl } from './mockData/eventsServiceMock';

class EventsService {
  async getEvents(options?: PaginationOptions): Promise<PaginatedResponse<EventWithDetails>> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.getEvents(options);
    }

    try {
      const page = options?.page || 1;
      const limit = options?.limit || 10;
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      // Get total count
      const { count } = await mockDb
        .from('events')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published')
        .gte('start_date', new Date().toISOString().split('T')[0]);

      // Get paginated data with related tables
      const { data, error } = await mockDb
        .from('events')
        .select(`
          *,
          address:addresses(*),
          contact:contacts(*),
          registrations:event_registrations(count)
        `)
        .eq('status', 'published')
        .gte('start_date', new Date().toISOString().split('T')[0])
        .order('start_date', { ascending: true })
        .range(from, to);

      if (error) throw error;

      // Transform data to match EventWithDetails interface
      const transformedData: EventWithDetails[] = (data || []).map(event => ({
        id: event.id,
        title: event.title,
        description: event.description || '',
        category: event.category,
        date: event.start_date,
        endDate: event.end_date,
        time: event.start_time,
        endTime: event.end_time,
        location: event.address ? 
          `${event.address.street}, ${event.address.city}, ${event.address.state} ${event.address.zip}` : 
          'TBD',
        virtualLink: event.virtual_link,
        isVirtual: event.is_virtual || false,
        maxAttendees: event.max_attendees || 0,
        currentAttendees: event.registrations?.[0]?.count || 0,
        waitlistEnabled: event.waitlist_enabled || false,
        ageRestrictions: event.age_restrictions,
        requirements: event.requirements || [],
        cost: event.cost ? Number(event.cost) : 0,
        requiresWaiver: event.requires_waiver || false,
        status: event.status || 'published',
        contactName: event.contact ? 
          `${event.contact.first_name} ${event.contact.last_name}` : 
          undefined,
        contactEmail: event.contact?.email,
        contactPhone: event.contact?.phone,
        imageUrl: event.image_url,
        documents: event.documents || []
      }));

      return {
        data: transformedData,
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit)
      };
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async getEventById(id: string): Promise<EventWithDetails | null> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.getEventById(id);
    }

    try {
      const { data, error } = await mockDb
        .from('events')
        .select(`
          *,
          address:addresses(*),
          contact:contacts(*),
          registrations:event_registrations(count)
        `)
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }

      if (!data) return null;

      // Transform to EventWithDetails
      return {
        id: data.id,
        title: data.title,
        description: data.description || '',
        category: data.category,
        date: data.start_date,
        endDate: data.end_date,
        time: data.start_time,
        endTime: data.end_time,
        location: data.address ? 
          `${data.address.street}, ${data.address.city}, ${data.address.state} ${data.address.zip}` : 
          'TBD',
        virtualLink: data.virtual_link,
        isVirtual: data.is_virtual || false,
        maxAttendees: data.max_attendees || 0,
        currentAttendees: data.registrations?.[0]?.count || 0,
        waitlistEnabled: data.waitlist_enabled || false,
        ageRestrictions: data.age_restrictions,
        requirements: data.requirements || [],
        cost: data.cost ? Number(data.cost) : 0,
        requiresWaiver: data.requires_waiver || false,
        status: data.status || 'published',
        contactName: data.contact ? 
          `${data.contact.first_name} ${data.contact.last_name}` : 
          undefined,
        contactEmail: data.contact?.email,
        contactPhone: data.contact?.phone,
        imageUrl: data.image_url,
        documents: data.documents || []
      };
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async getUserEventRegistrations(userId: string): Promise<EventRegistration[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.getUserEventRegistrations(userId);
    }

    try {
      const { data, error } = await mockDb
        .from('event_registrations')
        .select(`
          *,
          event:events(
            id,
            title,
            start_date,
            start_time,
            category,
            address:addresses(*)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform to EventRegistration interface
      return (data || []).map(reg => ({
        id: reg.id,
        eventId: reg.event_id,
        eventTitle: reg.event?.title || '',
        eventDate: reg.event?.start_date || '',
        eventTime: reg.event?.start_time || '',
        userId: reg.user_id,
        status: reg.status,
        numberOfAttendees: reg.number_of_attendees || 1,
        attendeeNames: reg.attendee_names || [],
        registeredDate: reg.registered_date ? 
          new Date(reg.registered_date).toISOString().split('T')[0] : 
          new Date().toISOString().split('T')[0],
        specialRequests: reg.special_requests,
        dietaryRestrictions: reg.dietary_restrictions,
        accessibilityNeeds: reg.accessibility_needs
      }));
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async registerForEvent(registration: Omit<EventRegistration, 'id' | 'registeredDate'>): Promise<EventRegistration> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.registerForEvent(registration as any);
    }

    try {
      // First check if event exists and has capacity
      const { data: event } = await mockDb
        .from('events')
        .select('max_attendees, registrations:event_registrations(count)')
        .eq('id', registration.eventId)
        .single();

      if (!event) throw new Error('Event not found');

      const currentAttendees = event.registrations?.[0]?.count || 0;
      const hasCapacity = !event.max_attendees || currentAttendees < event.max_attendees;

      const { data, error } = await mockDb
        .from('event_registrations')
        .insert({
          event_id: registration.eventId,
          user_id: registration.userId,
          status: hasCapacity ? 'registered' : 'waitlisted',
          number_of_attendees: registration.numberOfAttendees,
          attendee_names: registration.attendeeNames,
          special_requests: registration.specialRequests,
          dietary_restrictions: registration.dietaryRestrictions,
          accessibility_needs: registration.accessibilityNeeds
        })
        .select()
        .single();

      if (error) throw error;

      return {
        id: data.id,
        eventId: data.event_id,
        eventTitle: registration.eventTitle || '',
        eventDate: registration.eventDate || '',
        eventTime: registration.eventTime || '',
        userId: data.user_id,
        status: data.status,
        numberOfAttendees: data.number_of_attendees || 1,
        attendeeNames: data.attendee_names || [],
        registeredDate: new Date(data.registered_date).toISOString().split('T')[0],
        specialRequests: data.special_requests,
        dietaryRestrictions: data.dietary_restrictions,
        accessibilityNeeds: data.accessibility_needs
      };
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async cancelEventRegistration(registrationId: string): Promise<boolean> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.cancelEventRegistration(registrationId);
    }

    try {
      const { error } = await mockDb
        .from('event_registrations')
        .update({ status: 'cancelled' })
        .eq('id', registrationId);

      if (error) throw error;
      return true;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async rescheduleEventRegistration(registrationId: string, newEventId: string): Promise<boolean> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.rescheduleEventRegistration(registrationId, newEventId);
    }

    try {
      const { error } = await mockDb
        .from('event_registrations')
        .update({ 
          event_id: newEventId,
          registered_date: new Date().toISOString()
        })
        .eq('id', registrationId);

      if (error) throw error;
      return true;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async createEvent(event: Omit<EventWithDetails, 'id' | 'currentAttendees'>): Promise<EventWithDetails> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.createEvent(event as any);
    }

    try {
      // First, create address if location is provided
      let addressId = null;
      if (event.location && event.location !== 'TBD') {
        // Parse location string (this is simplified, you may need better parsing)
        const parts = event.location.split(',').map(p => p.trim());
        const { data: address } = await mockDb
          .from('addresses')
          .insert({
            street: parts[0] || '',
            city: parts[1] || '',
            state: parts[2]?.split(' ')[0] || '',
            zip: parts[2]?.split(' ')[1] || ''
          })
          .select()
          .single();
        
        addressId = address?.id;
      }

      // Create contact if provided
      let contactId = null;
      if (event.contactName || event.contactEmail) {
        const names = event.contactName?.split(' ') || [];
        const { data: contact } = await mockDb
          .from('contacts')
          .insert({
            first_name: names[0] || '',
            last_name: names.slice(1).join(' ') || '',
            email: event.contactEmail,
            phone: event.contactPhone
          })
          .select()
          .single();
        
        contactId = contact?.id;
      }

      // Create the event
      const { data, error } = await mockDb
        .from('events')
        .insert({
          title: event.title,
          description: event.description,
          category: event.category,
          status: event.status || 'published',
          start_date: event.date,
          end_date: event.endDate,
          start_time: event.time,
          end_time: event.endTime,
          address_id: addressId,
          virtual_link: event.virtualLink,
          is_virtual: event.isVirtual,
          max_attendees: event.maxAttendees,
          waitlist_enabled: event.waitlistEnabled,
          age_restrictions: event.ageRestrictions,
          requirements: event.requirements,
          cost: event.cost,
          requires_waiver: event.requiresWaiver,
          contact_id: contactId,
          image_url: event.imageUrl,
          documents: event.documents
        })
        .select()
        .single();

      if (error) throw error;

      return {
        ...event,
        id: data.id,
        currentAttendees: 0
      };
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async updateEvent(id: string, updates: Partial<EventWithDetails>): Promise<EventWithDetails | null> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.updateEvent(id, updates as any);
    }

    try {
      // Update address if location changed
      if (updates.location && updates.location !== 'TBD') {
        const { data: currentEvent } = await mockDb
          .from('events')
          .select('address_id')
          .eq('id', id)
          .single();

        if (currentEvent?.address_id) {
          const parts = updates.location.split(',').map(p => p.trim());
          await mockDb
            .from('addresses')
            .update({
              street: parts[0] || '',
              city: parts[1] || '',
              state: parts[2]?.split(' ')[0] || '',
              zip: parts[2]?.split(' ')[1] || ''
            })
            .eq('id', currentEvent.address_id);
        }
      }

      // Update the event
      const eventUpdates: any = {};
      if (updates.title !== undefined) eventUpdates.title = updates.title;
      if (updates.description !== undefined) eventUpdates.description = updates.description;
      if (updates.category !== undefined) eventUpdates.category = updates.category;
      if (updates.status !== undefined) eventUpdates.status = updates.status;
      if (updates.date !== undefined) eventUpdates.start_date = updates.date;
      if (updates.endDate !== undefined) eventUpdates.end_date = updates.endDate;
      if (updates.time !== undefined) eventUpdates.start_time = updates.time;
      if (updates.endTime !== undefined) eventUpdates.end_time = updates.endTime;
      if (updates.virtualLink !== undefined) eventUpdates.virtual_link = updates.virtualLink;
      if (updates.isVirtual !== undefined) eventUpdates.is_virtual = updates.isVirtual;
      if (updates.maxAttendees !== undefined) eventUpdates.max_attendees = updates.maxAttendees;
      if (updates.waitlistEnabled !== undefined) eventUpdates.waitlist_enabled = updates.waitlistEnabled;
      if (updates.ageRestrictions !== undefined) eventUpdates.age_restrictions = updates.ageRestrictions;
      if (updates.requirements !== undefined) eventUpdates.requirements = updates.requirements;
      if (updates.cost !== undefined) eventUpdates.cost = updates.cost;
      if (updates.requiresWaiver !== undefined) eventUpdates.requires_waiver = updates.requiresWaiver;
      if (updates.imageUrl !== undefined) eventUpdates.image_url = updates.imageUrl;
      if (updates.documents !== undefined) eventUpdates.documents = updates.documents;

      const { error } = await mockDb
        .from('events')
        .update(eventUpdates)
        .eq('id', id);

      if (error) throw error;

      // Return updated event
      return await this.getEventById(id);
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async deleteEvent(id: string): Promise<boolean> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockEventsServiceImpl.deleteEvent(id);
    }

    try {
      const { error } = await mockDb
        .from('events')
        .update({ status: 'cancelled' })
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }
}

export const eventsService = new EventsService();