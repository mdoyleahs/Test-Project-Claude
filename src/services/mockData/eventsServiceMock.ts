import { Event, EventRegistration, EventWithDetails } from '@/types/events';
import { PaginationOptions, PaginatedResponse } from '../config';

// Extended EventWithDetails interface to match what the service expects
interface ExtendedEventWithDetails extends Event {
  description: string;
  category: 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer';
  date: string;
  endDate?: string;
  time: string;
  endTime?: string;
  location: string;
  virtualLink?: string;
  isVirtual?: boolean;
  maxAttendees: number;
  currentAttendees: number;
  waitlistEnabled?: boolean;
  ageRestrictions?: string;
  requirements?: string[];
  cost?: number;
  requiresWaiver?: boolean;
  status?: 'published' | 'draft' | 'cancelled';
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  imageUrl?: string;
  documents?: string[];
  eventTitle?: string;
  eventDate?: string;
  eventTime?: string;
  attendeeNames?: string[];
  dietaryRestrictions?: string;
  accessibilityNeeds?: string;
}

// Mock events data
const mockEvents: ExtendedEventWithDetails[] = [
  {
    id: 'event-1',
    title: 'Community Food Drive',
    description: 'Join us for our monthly community food drive. Help collect and distribute food to families in need.',
    category: 'community',
    date: new Date(Date.now() + 604800000).toISOString().split('T')[0], // 1 week from now
    endDate: new Date(Date.now() + 604800000).toISOString().split('T')[0],
    time: '09:00',
    endTime: '14:00',
    location: '123 Main Street, City, ST 12345',
    isVirtual: false,
    maxAttendees: 50,
    currentAttendees: 23,
    waitlistEnabled: true,
    ageRestrictions: 'All ages welcome',
    requirements: ['Comfortable shoes', 'Ability to lift 20 lbs'],
    cost: 0,
    requiresWaiver: false,
    status: 'published',
    contactName: 'John Smith',
    contactEmail: 'john@example.org',
    contactPhone: '555-0100',
    image: '/images/food-drive.jpg',
    imageUrl: '/images/food-drive.jpg',
    documents: []
  },
  {
    id: 'event-2',
    title: 'Holiday Celebration',
    description: 'Annual holiday celebration with music, food, and activities for the whole family.',
    category: 'holiday',
    date: new Date(Date.now() + 2592000000).toISOString().split('T')[0], // 30 days from now
    endDate: new Date(Date.now() + 2592000000).toISOString().split('T')[0],
    time: '17:00',
    endTime: '20:00',
    location: '456 Oak Avenue, City, ST 12345',
    isVirtual: false,
    maxAttendees: 200,
    currentAttendees: 87,
    waitlistEnabled: false,
    ageRestrictions: 'Family friendly',
    requirements: [],
    cost: 15,
    requiresWaiver: false,
    status: 'published',
    contactName: 'Sarah Johnson',
    contactEmail: 'sarah@example.org',
    contactPhone: '555-0101',
    image: '/images/holiday-celebration.jpg',
    imageUrl: '/images/holiday-celebration.jpg',
    documents: ['/docs/holiday-flyer.pdf']
  },
  {
    id: 'event-3',
    title: 'Financial Literacy Workshop',
    description: 'Learn essential financial skills including budgeting, saving, and investing basics.',
    category: 'educational',
    date: new Date(Date.now() + 259200000).toISOString().split('T')[0], // 3 days from now
    time: '18:00',
    endTime: '20:00',
    location: 'Virtual Event',
    virtualLink: 'https://zoom.us/j/123456789',
    isVirtual: true,
    maxAttendees: 100,
    currentAttendees: 45,
    waitlistEnabled: false,
    ageRestrictions: '18+',
    requirements: ['Computer or smartphone with internet'],
    cost: 0,
    requiresWaiver: false,
    status: 'published',
    contactName: 'Mike Chen',
    contactEmail: 'mike@example.org',
    contactPhone: '555-0102',
    image: '/images/workshop.jpg',
    imageUrl: '/images/workshop.jpg',
    documents: ['/docs/workshop-materials.pdf']
  },
  {
    id: 'event-4',
    title: 'Youth Basketball Tournament',
    description: '3-on-3 basketball tournament for youth ages 12-17. Prizes for top teams!',
    category: 'sports',
    date: new Date(Date.now() + 1209600000).toISOString().split('T')[0], // 2 weeks from now
    endDate: new Date(Date.now() + 1296000000).toISOString().split('T')[0], // 2 weeks + 1 day
    time: '08:00',
    endTime: '17:00',
    location: '789 Sports Complex, City, ST 12345',
    isVirtual: false,
    maxAttendees: 120,
    currentAttendees: 78,
    waitlistEnabled: true,
    ageRestrictions: 'Ages 12-17',
    requirements: ['Athletic wear', 'Water bottle', 'Signed waiver'],
    cost: 25,
    requiresWaiver: true,
    status: 'published',
    contactName: 'David Brown',
    contactEmail: 'david@example.org',
    contactPhone: '555-0103',
    image: '/images/basketball.jpg',
    imageUrl: '/images/basketball.jpg',
    documents: ['/docs/tournament-rules.pdf', '/docs/waiver-form.pdf']
  },
  {
    id: 'event-5',
    title: 'Park Cleanup Volunteer Day',
    description: 'Help beautify our community park! Tools and refreshments provided.',
    category: 'volunteer',
    date: new Date(Date.now() + 345600000).toISOString().split('T')[0], // 4 days from now
    time: '08:00',
    endTime: '12:00',
    location: 'Central Park, 100 Park Rd, City, ST 12345',
    isVirtual: false,
    maxAttendees: 30,
    currentAttendees: 12,
    waitlistEnabled: false,
    ageRestrictions: 'Ages 10+ (under 16 with adult)',
    requirements: ['Closed-toe shoes', 'Work gloves (if you have them)'],
    cost: 0,
    requiresWaiver: true,
    status: 'published',
    contactName: 'Lisa Wang',
    contactEmail: 'lisa@example.org',
    contactPhone: '555-0104',
    image: '/images/park-cleanup.jpg',
    imageUrl: '/images/park-cleanup.jpg',
    documents: []
  }
];

// Mock event registrations
let mockRegistrations: EventRegistration[] = [
  {
    id: 'reg-1',
    userId: 'user-1',
    eventId: 'event-1',
    registeredDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    status: 'registered',
    numberOfAttendees: 2,
    specialRequests: 'Vegetarian meals please',
    emergencyContact: {
      name: 'Jane Doe',
      phone: '555-9999',
      relationship: 'Spouse'
    },
    waiverSigned: true
  },
  {
    id: 'reg-2',
    userId: 'user-1',
    eventId: 'event-3',
    registeredDate: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    status: 'registered',
    numberOfAttendees: 1,
    emergencyContact: {
      name: 'Jane Doe',
      phone: '555-9999',
      relationship: 'Spouse'
    },
    waiverSigned: false
  }
];

export const mockEventsServiceImpl = {
  async getEvents(options?: PaginationOptions): Promise<PaginatedResponse<ExtendedEventWithDetails>> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network delay

    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const start = (page - 1) * limit;
    const end = start + limit;

    // Filter for published and future events
    const now = new Date().toISOString().split('T')[0];
    const activeEvents = mockEvents.filter(event =>
      event.status === 'published' && event.date >= now
    );

    // Sort by date
    const sortedEvents = [...activeEvents].sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Paginate
    const paginatedEvents = sortedEvents.slice(start, end);

    return {
      data: paginatedEvents,
      total: sortedEvents.length,
      page,
      limit,
      totalPages: Math.ceil(sortedEvents.length / limit)
    };
  },

  async getEventById(id: string): Promise<ExtendedEventWithDetails | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockEvents.find(event => event.id === id) || null;
  },

  async getUserEventRegistrations(userId: string): Promise<EventRegistration[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockRegistrations.filter(reg => reg.userId === userId);
  },

  async registerForEvent(
    registration: Omit<EventRegistration, 'id' | 'registeredDate'>
  ): Promise<EventRegistration> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const event = mockEvents.find(e => e.id === registration.eventId);
    if (!event) throw new Error('Event not found');

    const hasCapacity = event.currentAttendees + registration.numberOfAttendees <= event.maxAttendees;

    const newRegistration: EventRegistration = {
      ...registration,
      id: `reg-${Date.now()}`,
      registeredDate: new Date().toISOString().split('T')[0],
      status: hasCapacity ? 'registered' : (event.waitlistEnabled ? 'registered' : 'cancelled'),
      waiverSigned: registration.waiverSigned || false,
      emergencyContact: registration.emergencyContact || {
        name: '',
        phone: '',
        relationship: ''
      }
    };

    mockRegistrations.push(newRegistration);

    // Update event attendee count
    if (hasCapacity) {
      event.currentAttendees += registration.numberOfAttendees;
    }

    return newRegistration;
  },

  async cancelEventRegistration(registrationId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const registration = mockRegistrations.find(r => r.id === registrationId);
    if (!registration) return false;

    // Update event attendee count
    const event = mockEvents.find(e => e.id === registration.eventId);
    if (event && registration.status === 'registered') {
      event.currentAttendees = Math.max(0, event.currentAttendees - registration.numberOfAttendees);
    }

    registration.status = 'cancelled';
    return true;
  },

  async rescheduleEventRegistration(registrationId: string, newEventId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const registration = mockRegistrations.find(r => r.id === registrationId);
    if (!registration) return false;

    const oldEvent = mockEvents.find(e => e.id === registration.eventId);
    const newEvent = mockEvents.find(e => e.id === newEventId);

    if (!newEvent) return false;

    // Check capacity in new event
    const hasCapacity = newEvent.currentAttendees + registration.numberOfAttendees <= newEvent.maxAttendees;
    if (!hasCapacity && !newEvent.waitlistEnabled) return false;

    // Update old event attendee count
    if (oldEvent && registration.status === 'registered') {
      oldEvent.currentAttendees = Math.max(0, oldEvent.currentAttendees - registration.numberOfAttendees);
    }

    // Update new event attendee count
    if (hasCapacity) {
      newEvent.currentAttendees += registration.numberOfAttendees;
    }

    registration.eventId = newEventId;
    registration.registeredDate = new Date().toISOString().split('T')[0];
    registration.status = hasCapacity ? 'registered' : 'registered'; // waitlisted if implemented

    return true;
  },

  async createEvent(
    event: Omit<ExtendedEventWithDetails, 'id' | 'currentAttendees'>
  ): Promise<ExtendedEventWithDetails> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const newEvent: ExtendedEventWithDetails = {
      ...event,
      id: `event-${Date.now()}`,
      currentAttendees: 0,
      status: event.status || 'published',
      image: event.imageUrl || '/images/default-event.jpg'
    };

    mockEvents.push(newEvent);
    return newEvent;
  },

  async updateEvent(
    id: string,
    updates: Partial<ExtendedEventWithDetails>
  ): Promise<ExtendedEventWithDetails | null> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const index = mockEvents.findIndex(e => e.id === id);
    if (index === -1) return null;

    mockEvents[index] = {
      ...mockEvents[index],
      ...updates,
      id // Ensure ID doesn't change
    };

    return mockEvents[index];
  },

  async deleteEvent(id: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const index = mockEvents.findIndex(e => e.id === id);
    if (index === -1) return false;

    // Cancel all registrations for this event
    mockRegistrations
      .filter(r => r.eventId === id)
      .forEach(r => r.status = 'cancelled');

    // Mark event as cancelled instead of deleting
    mockEvents[index].status = 'cancelled';

    return true;
  }
};