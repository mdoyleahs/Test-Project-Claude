import { PantryRepository } from './repo.interface';
import {
  PantryService,
  PantryRegistration,
  PantryServiceFilter,
  PantryRegistrationRequest
} from '../types';

export class MockPantryRepository implements PantryRepository {
  private mockServices: PantryService[] = [
    // Food pantry services
    {
      id: '1',
      name: 'Weekly Food Distribution',
      type: 'food',
      description: 'Fresh groceries including produce, dairy, and pantry staples for families in need.',
      location: 'Kansas City Dream Center',
      address: '1500 Central Avenue, Kansas City, KS 66102',
      availableDays: ['tuesday'],
      timeSlots: [
        {
          id: 'ts1',
          startTime: '10:00 AM',
          endTime: '2:00 PM',
          maxParticipants: 50,
          currentParticipants: 23
        }
      ],
      requirements: ['Kansas City area residency', 'Photo ID required'],
      maxParticipantsPerSlot: 50,
      isActive: true,
      contactPerson: 'Sarah Johnson',
      contactPhone: '(913) 555-0123'
    },
    {
      id: '2',
      name: 'Mobile Food Pantry',
      type: 'food',
      description: 'Food distribution at community locations for easier access.',
      location: 'Community Center East',
      address: '789 Oak Street, Kansas City, KS 66103',
      availableDays: ['thursday'],
      timeSlots: [
        {
          id: 'ts2',
          startTime: '12:00 PM',
          endTime: '4:00 PM',
          maxParticipants: 30,
          currentParticipants: 18
        }
      ],
      requirements: ['Photo ID required'],
      maxParticipantsPerSlot: 30,
      isActive: true,
      contactPerson: 'Michael Davis',
      contactPhone: '(913) 555-0124'
    },
    {
      id: '3',
      name: 'Senior Food Program',
      type: 'food',
      description: 'Special food distribution program for seniors 60 and older.',
      location: 'Kansas City Dream Center',
      address: '1500 Central Avenue, Kansas City, KS 66102',
      availableDays: ['wednesday'],
      timeSlots: [
        {
          id: 'ts3',
          startTime: '9:00 AM',
          endTime: '11:00 AM',
          maxParticipants: 25,
          currentParticipants: 15
        }
      ],
      requirements: ['Age 60+', 'Photo ID required'],
      maxParticipantsPerSlot: 25,
      isActive: true,
      contactPerson: 'Linda Martinez',
      contactPhone: '(913) 555-0125'
    },
    // Clothing pantry services
    {
      id: '4',
      name: 'General Clothing Distribution',
      type: 'clothing',
      description: 'Clothing for all ages and sizes including professional attire, casual wear, and seasonal items.',
      location: 'Kansas City Dream Center',
      address: '1500 Central Avenue, Kansas City, KS 66102',
      availableDays: ['monday'],
      timeSlots: [
        {
          id: 'ts4',
          startTime: '11:00 AM',
          endTime: '3:00 PM',
          maxParticipants: 40,
          currentParticipants: 15
        }
      ],
      requirements: ['Photo ID required'],
      maxParticipantsPerSlot: 40,
      isActive: true,
      contactPerson: 'Jennifer Wilson',
      contactPhone: '(913) 555-0126'
    },
    {
      id: '5',
      name: 'Back-to-School Clothing Drive',
      type: 'clothing',
      description: 'Special event focused on school-appropriate clothing and supplies for students.',
      location: 'Community Center West',
      address: '456 Pine Street, Kansas City, KS 66104',
      availableDays: ['saturday'],
      timeSlots: [
        {
          id: 'ts5',
          startTime: '10:00 AM',
          endTime: '2:00 PM',
          maxParticipants: 60,
          currentParticipants: 28
        }
      ],
      requirements: ['Photo ID required', 'School enrollment verification'],
      maxParticipantsPerSlot: 60,
      isActive: true,
      contactPerson: 'David Thompson',
      contactPhone: '(913) 555-0127'
    },
    {
      id: '6',
      name: 'Professional Attire Workshop',
      type: 'clothing',
      description: 'Get job interview ready with professional clothing and career counseling.',
      location: 'Kansas City Dream Center',
      address: '1500 Central Avenue, Kansas City, KS 66102',
      availableDays: ['friday'],
      timeSlots: [
        {
          id: 'ts6',
          startTime: '1:00 PM',
          endTime: '4:00 PM',
          maxParticipants: 20,
          currentParticipants: 12
        }
      ],
      requirements: ['Photo ID required', 'Job search documentation'],
      maxParticipantsPerSlot: 20,
      isActive: true,
      contactPerson: 'Amanda Clark',
      contactPhone: '(913) 555-0128'
    }
  ];

  private mockRegistrations: PantryRegistration[] = [
    {
      id: 'reg1',
      userId: 'user1',
      serviceId: '1',
      appointmentDate: '2024-06-08',
      timeSlotId: 'ts1',
      status: 'scheduled',
      registeredDate: '2024-06-01',
      householdSize: 3,
      specialRequests: 'Vegetarian options preferred'
    },
    {
      id: 'reg2',
      userId: 'user1',
      serviceId: '4',
      appointmentDate: '2024-06-09',
      timeSlotId: 'ts4',
      status: 'scheduled',
      registeredDate: '2024-06-02',
      householdSize: 3,
      specialRequests: 'Need children sizes 8-10'
    }
  ];

  // Simulate network delay
  private async delay(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  async listServices(filter?: PantryServiceFilter): Promise<PantryService[]> {
    await this.delay();

    let services = [...this.mockServices];

    if (filter?.type) {
      services = services.filter(service => service.type === filter.type);
    }

    if (filter?.location) {
      services = services.filter(service =>
        service.location.toLowerCase().includes(filter.location!.toLowerCase())
      );
    }

    if (filter?.isActive !== undefined) {
      services = services.filter(service => service.isActive === filter.isActive);
    }

    return services;
  }

  async getService(id: string): Promise<PantryService | null> {
    await this.delay();
    return this.mockServices.find(service => service.id === id) || null;
  }

  async listRegistrations(userId?: string): Promise<PantryRegistration[]> {
    await this.delay();

    if (userId) {
      return this.mockRegistrations.filter(reg => reg.userId === userId);
    }

    return [...this.mockRegistrations];
  }

  async getRegistration(id: string): Promise<PantryRegistration | null> {
    await this.delay();
    return this.mockRegistrations.find(reg => reg.id === id) || null;
  }

  async registerForService(request: PantryRegistrationRequest): Promise<PantryRegistration> {
    await this.delay();

    const newRegistration: PantryRegistration = {
      id: `reg${this.mockRegistrations.length + 1}`,
      userId: 'current-user', // In real implementation, would come from auth context
      serviceId: request.serviceId,
      appointmentDate: request.appointmentDate,
      timeSlotId: request.timeSlotId,
      status: 'scheduled',
      registeredDate: new Date().toISOString().split('T')[0],
      householdSize: request.householdSize,
      specialRequests: request.specialRequests
    };

    this.mockRegistrations.push(newRegistration);

    // Update the service's current participants count
    const service = this.mockServices.find(s => s.id === request.serviceId);
    if (service) {
      const timeSlot = service.timeSlots.find(ts => ts.id === request.timeSlotId);
      if (timeSlot) {
        timeSlot.currentParticipants += 1;
      }
    }

    return newRegistration;
  }

  async updateRegistration(id: string, data: Partial<PantryRegistration>): Promise<PantryRegistration> {
    await this.delay();

    const index = this.mockRegistrations.findIndex(reg => reg.id === id);
    if (index === -1) throw new Error('Registration not found');

    this.mockRegistrations[index] = {
      ...this.mockRegistrations[index],
      ...data
    };

    return this.mockRegistrations[index];
  }

  async cancelRegistration(id: string): Promise<void> {
    await this.delay();

    const registration = this.mockRegistrations.find(reg => reg.id === id);
    if (!registration) throw new Error('Registration not found');

    // Update status to cancelled
    registration.status = 'cancelled';

    // Decrease the service's current participants count
    const service = this.mockServices.find(s => s.id === registration.serviceId);
    if (service) {
      const timeSlot = service.timeSlots.find(ts => ts.id === registration.timeSlotId);
      if (timeSlot) {
        timeSlot.currentParticipants = Math.max(0, timeSlot.currentParticipants - 1);
      }
    }
  }
}