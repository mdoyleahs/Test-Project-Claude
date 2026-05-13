/**
 * Mock Repository Implementation for Volunteer Opportunities
 * In-memory implementation for development and testing
 */

import type {
  VolunteerOpportunity,
  CreateVolunteerOpportunityDTO,
  UpdateVolunteerOpportunityDTO,
  VolunteerOpportunityFilters,
  VolunteerOpportunityResponse,
  VolunteerOpportunityListResponse,
  CreateVolunteerRegistrationDTO,
  VolunteerRegistrationResponse,
  VolunteerRegistration,
  DEFAULT_PAGE_SIZE
} from '../types';
import type { IVolunteerOpportunityRepository } from './repo.interface';
import { RepositoryError } from './repo.interface';

export class MockVolunteerOpportunityRepository implements IVolunteerOpportunityRepository {
  private opportunities: Map<string, VolunteerOpportunity> = new Map();
  private registrations: Map<string, VolunteerRegistration> = new Map();
  private nextOpportunityId = 7;
  private nextRegistrationId = 1;

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    // Add the 6 volunteer opportunities from the hardcoded data
    const sampleOpportunities: VolunteerOpportunity[] = [
      {
        id: '1',
        title: 'Food Distribution Assistant',
        description: 'Help pack and distribute food to community members during our weekly food pantry events.',
        date: '2024-06-08',
        startTime: '9:00 AM',
        endTime: '3:00 PM',
        location: 'Kansas City Dream Center',
        locationId: '1',
        address: '1500 Central Avenue, Kansas City, KS 66102',
        maxVolunteers: 24,
        currentVolunteers: 6,
        skills: ['Ability to lift 25lbs', 'Comfortable interacting with public'],
        minimumAge: 0,
        contactPerson: 'Sarah Johnson',
        contactEmail: 'sarah@kcdreamcenter.org',
        registrationDeadline: '2024-06-07',
        isActive: true,
        category: 'food_distribution'
      },
      {
        id: '2',
        title: 'Clothing Pantry Organizer',
        description: 'Sort, organize, and help distribute clothing items to families in need.',
        date: '2024-06-09',
        startTime: '10:00 AM',
        endTime: '2:00 PM',
        location: 'Kansas City Dream Center',
        locationId: '1',
        address: '1500 Central Avenue, Kansas City, KS 66102',
        maxVolunteers: 8,
        currentVolunteers: 5,
        skills: ['Attention to detail', 'Customer service skills'],
        minimumAge: 0,
        contactPerson: 'Maria Rodriguez',
        contactEmail: 'maria@kcdreamcenter.org',
        registrationDeadline: '2024-06-08',
        isActive: true,
        category: 'community_outreach'
      },
      {
        id: '3',
        title: 'Youth Mentorship Program',
        description: 'Work with local youth providing homework help, life skills coaching, and positive role modeling.',
        date: '2024-06-11',
        startTime: '3:30 PM',
        endTime: '6:30 PM',
        location: 'Community Center East',
        locationId: '2',
        address: '789 Oak Street, Kansas City, KS 66103',
        maxVolunteers: 10,
        currentVolunteers: 4,
        skills: ['Background check required', 'Experience with youth preferred'],
        minimumAge: 18,
        contactPerson: 'David Chen',
        contactEmail: 'david@kcdreamcenter.org',
        registrationDeadline: '2024-06-10',
        isActive: true,
        category: 'education'
      },
      {
        id: '4',
        title: 'Administrative Support',
        description: 'Help with data entry, phone calls, and general office support to keep our programs running smoothly.',
        date: '2024-06-12',
        startTime: '9:00 AM',
        endTime: '1:00 PM',
        location: 'Kansas City Dream Center',
        locationId: '1',
        address: '1500 Central Avenue, Kansas City, KS 66102',
        maxVolunteers: 5,
        currentVolunteers: 2,
        skills: ['Basic computer skills', 'Professional phone manner'],
        minimumAge: 0,
        contactPerson: 'Jennifer Smith',
        contactEmail: 'jennifer@kcdreamcenter.org',
        registrationDeadline: '2024-06-11',
        isActive: true,
        category: 'administrative'
      },
      {
        id: '5',
        title: 'Mobile Food Distribution',
        description: 'Help distribute food at various mobile locations throughout the community.',
        date: '2024-06-13',
        startTime: '10:00 AM',
        endTime: '2:00 PM',
        location: 'Various Mobile Locations',
        address: 'Multiple community sites',
        maxVolunteers: 15,
        currentVolunteers: 3,
        skills: ['Must be comfortable working outdoors', 'Physical activity required'],
        minimumAge: 0,
        contactPerson: 'Robert Wilson',
        contactEmail: 'robert@kcdreamcenter.org',
        registrationDeadline: '2024-06-12',
        isActive: true,
        category: 'food_distribution'
      },
      {
        id: '6',
        title: 'Community Garden Maintenance',
        description: 'Help maintain our community garden that provides fresh produce for our food pantry.',
        date: '2024-06-14',
        startTime: '8:00 AM',
        endTime: '12:00 PM',
        location: 'Community Garden Site',
        locationId: '3',
        address: '456 Garden Lane, Kansas City, KS 66104',
        maxVolunteers: 12,
        currentVolunteers: 4,
        skills: ['Comfortable working outdoors', 'Bring work gloves'],
        minimumAge: 0,
        contactPerson: 'Lisa Brown',
        contactEmail: 'lisa@kcdreamcenter.org',
        registrationDeadline: '2024-06-13',
        isActive: true,
        category: 'maintenance'
      }
    ];

    sampleOpportunities.forEach(opportunity => this.opportunities.set(opportunity.id, opportunity));
    this.nextOpportunityId = 7;
  }

  private async delay(ms: number = 100): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async list(filters?: VolunteerOpportunityFilters): Promise<VolunteerOpportunityListResponse> {
    await this.delay();
    let opportunities = Array.from(this.opportunities.values());

    // Apply filters if provided
    if (filters?.category) {
      opportunities = opportunities.filter(opportunity => opportunity.category === filters.category);
    }

    if (filters?.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      opportunities = opportunities.filter(opportunity =>
        opportunity.title.toLowerCase().includes(term) ||
        opportunity.description.toLowerCase().includes(term)
      );
    }

    if (filters?.date) {
      opportunities = opportunities.filter(opportunity => opportunity.date === filters.date);
    }

    if (filters?.spotsAvailable) {
      if (filters.spotsAvailable === 'low') {
        opportunities = opportunities.filter(opportunity =>
          (opportunity.maxVolunteers - opportunity.currentVolunteers) <= 5
        );
      } else if (filters.spotsAvailable === 'medium') {
        opportunities = opportunities.filter(opportunity => {
          const available = opportunity.maxVolunteers - opportunity.currentVolunteers;
          return available > 5 && available <= 10;
        });
      } else if (filters.spotsAvailable === 'high') {
        opportunities = opportunities.filter(opportunity =>
          (opportunity.maxVolunteers - opportunity.currentVolunteers) > 10
        );
      }
    }

    if (filters?.isActive !== undefined) {
      opportunities = opportunities.filter(opportunity => opportunity.isActive === filters.isActive);
    }

    return {
      data: opportunities,
      success: true,
      totalCount: opportunities.length,
      hasMore: false
    };
  }

  async get(id: string): Promise<VolunteerOpportunityResponse> {
    await this.delay();
    const opportunity = this.opportunities.get(id);

    if (!opportunity) {
      throw new RepositoryError(`Volunteer opportunity with id ${id} not found`, 'NOT_FOUND');
    }

    return { data: opportunity, success: true };
  }

  async create(data: CreateVolunteerOpportunityDTO): Promise<VolunteerOpportunityResponse> {
    await this.delay();

    const newOpportunity: VolunteerOpportunity = {
      id: String(this.nextOpportunityId++),
      title: data.title,
      description: data.description,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location,
      address: data.address,
      maxVolunteers: data.maxVolunteers,
      currentVolunteers: 0,
      skills: data.skills,
      minimumAge: data.minimumAge,
      contactPerson: data.contactPerson,
      contactEmail: data.contactEmail,
      registrationDeadline: data.registrationDeadline,
      isActive: true,
      category: data.category
    };

    this.opportunities.set(newOpportunity.id, newOpportunity);
    return { data: newOpportunity, success: true, message: 'Volunteer opportunity created successfully' };
  }

  async update(data: UpdateVolunteerOpportunityDTO): Promise<VolunteerOpportunityResponse> {
    await this.delay();

    const opportunity = this.opportunities.get(data.id);
    if (!opportunity) {
      throw new RepositoryError(`Volunteer opportunity with id ${data.id} not found`, 'NOT_FOUND');
    }

    const updatedOpportunity = {
      ...opportunity,
      ...data
    };

    this.opportunities.set(data.id, updatedOpportunity);
    return { data: updatedOpportunity, success: true, message: 'Volunteer opportunity updated successfully' };
  }

  async remove(id: string): Promise<{ success: boolean; message?: string }> {
    await this.delay();

    if (!this.opportunities.has(id)) {
      throw new RepositoryError(`Volunteer opportunity with id ${id} not found`, 'NOT_FOUND');
    }

    this.opportunities.delete(id);
    return { success: true, message: 'Volunteer opportunity deleted successfully' };
  }

  async register(data: CreateVolunteerRegistrationDTO): Promise<VolunteerRegistrationResponse> {
    await this.delay();

    const opportunity = this.opportunities.get(data.opportunityId);
    if (!opportunity) {
      throw new RepositoryError(`Volunteer opportunity with id ${data.opportunityId} not found`, 'NOT_FOUND');
    }

    if (opportunity.currentVolunteers >= opportunity.maxVolunteers) {
      throw new RepositoryError('This volunteer opportunity is full', 'CONFLICT');
    }

    const newRegistration: VolunteerRegistration = {
      id: String(this.nextRegistrationId++),
      opportunityId: data.opportunityId,
      userId: data.userId,
      groupId: data.groupId,
      registeredDate: new Date().toISOString(),
      status: 'registered',
      notes: data.notes
    };

    // Update the opportunity's current volunteer count
    const updatedOpportunity = {
      ...opportunity,
      currentVolunteers: opportunity.currentVolunteers + 1
    };
    this.opportunities.set(opportunity.id, updatedOpportunity);

    this.registrations.set(newRegistration.id, newRegistration);
    return { data: newRegistration, success: true, message: 'Registration successful' };
  }
}