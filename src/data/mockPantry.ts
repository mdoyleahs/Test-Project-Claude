import {
  PantryService,
  PantryRegistration,
  PantryMetrics,
  TimeSlot,
  PantryItem
} from '@/types/pantry';

// Mock pantry services
export const mockPantryServices: PantryService[] = [
  {
    id: 'service-1',
    name: 'Food Pantry',
    type: 'food',
    description: 'Weekly food distribution for families in need',
    location: 'Main Building',
    address: '123 Main St, City, ST 12345',
    availableDays: ['monday', 'wednesday', 'friday'],
    timeSlots: [
      {
        id: 'slot-1',
        startTime: '09:00',
        endTime: '10:00',
        maxParticipants: 20,
        currentParticipants: 12
      },
      {
        id: 'slot-2',
        startTime: '10:00',
        endTime: '11:00',
        maxParticipants: 20,
        currentParticipants: 18
      },
      {
        id: 'slot-3',
        startTime: '11:00',
        endTime: '12:00',
        maxParticipants: 20,
        currentParticipants: 5
      }
    ],
    requirements: [
      'Photo ID required',
      'Proof of address',
      'One visit per week maximum'
    ],
    maxParticipantsPerSlot: 20,
    isActive: true,
    contactPerson: 'Jane Smith',
    contactPhone: '555-0100'
  },
  {
    id: 'service-2',
    name: 'Clothing Bank',
    type: 'clothing',
    description: 'Free clothing for individuals and families',
    location: 'Community Center',
    address: '456 Oak Ave, City, ST 12345',
    availableDays: ['tuesday', 'thursday', 'saturday'],
    timeSlots: [
      {
        id: 'slot-4',
        startTime: '10:00',
        endTime: '11:30',
        maxParticipants: 15,
        currentParticipants: 8
      },
      {
        id: 'slot-5',
        startTime: '13:00',
        endTime: '14:30',
        maxParticipants: 15,
        currentParticipants: 10
      }
    ],
    requirements: [
      'Registration required',
      'Limit 5 items per person per visit'
    ],
    maxParticipantsPerSlot: 15,
    isActive: true,
    contactPerson: 'Bob Johnson',
    contactPhone: '555-0101'
  },
  {
    id: 'service-3',
    name: 'Household Essentials',
    type: 'household',
    description: 'Cleaning supplies, toiletries, and household items',
    location: 'Warehouse',
    address: '789 Pine Rd, City, ST 12345',
    availableDays: ['saturday'],
    timeSlots: [
      {
        id: 'slot-6',
        startTime: '09:00',
        endTime: '12:00',
        maxParticipants: 30,
        currentParticipants: 22
      }
    ],
    requirements: [
      'Monthly limit applies',
      'Must be registered client'
    ],
    maxParticipantsPerSlot: 30,
    isActive: true,
    contactPerson: 'Mary Wilson',
    contactPhone: '555-0102'
  }
];

// Mock pantry registrations
export const mockPantryRegistrations: PantryRegistration[] = [
  {
    id: 'reg-1',
    userId: 'user-1',
    serviceId: 'service-1',
    appointmentDate: new Date().toISOString(),
    timeSlotId: 'slot-1',
    status: 'scheduled',
    registeredDate: new Date(Date.now() - 86400000).toISOString(),
    householdSize: 4,
    specialRequests: 'Gluten-free items if available',
    notes: 'First-time visitor'
  },
  {
    id: 'reg-2',
    userId: 'user-2',
    serviceId: 'service-2',
    appointmentDate: new Date(Date.now() + 86400000).toISOString(),
    timeSlotId: 'slot-4',
    status: 'scheduled',
    registeredDate: new Date(Date.now() - 172800000).toISOString(),
    householdSize: 2
  },
  {
    id: 'reg-3',
    userId: 'user-1',
    serviceId: 'service-1',
    appointmentDate: new Date(Date.now() - 604800000).toISOString(),
    timeSlotId: 'slot-2',
    status: 'completed',
    registeredDate: new Date(Date.now() - 691200000).toISOString(),
    householdSize: 4,
    itemsReceived: [
      {
        category: 'Grains',
        items: ['Rice', 'Pasta', 'Bread'],
        quantity: 5,
        unit: 'lbs'
      },
      {
        category: 'Proteins',
        items: ['Canned beans', 'Peanut butter'],
        quantity: 3,
        unit: 'items'
      },
      {
        category: 'Produce',
        items: ['Fresh vegetables', 'Fruits'],
        quantity: 10,
        unit: 'lbs'
      }
    ],
    checkInTime: new Date(Date.now() - 604800000).toISOString(),
    checkOutTime: new Date(Date.now() - 604700000).toISOString()
  }
];

// Mock pantry metrics
export const mockPantryMetrics: PantryMetrics = {
  totalVisits: 24,
  totalItemsReceived: 387,
  favoritePantryType: 'Food Pantry',
  lastVisitDate: new Date(Date.now() - 604800000).toISOString(),
  upcomingAppointments: 2,
  householdBenefit: {
    monthlyValue: 450.00,
    itemsThisMonth: 85,
    frequencyThisYear: 18
  }
};

// Utility functions
export const getPantryServices = (): PantryService[] => {
  return [...mockPantryServices];
};

export const getPantryService = (id: string): PantryService | undefined => {
  return mockPantryServices.find(service => service.id === id);
};

export const getPantryRegistrations = (userId?: string): PantryRegistration[] => {
  if (userId) {
    return mockPantryRegistrations.filter(reg => reg.userId === userId);
  }
  return [...mockPantryRegistrations];
};

export const getPantryRegistration = (id: string): PantryRegistration | undefined => {
  return mockPantryRegistrations.find(reg => reg.id === id);
};

export const createPantryRegistration = (
  registration: Omit<PantryRegistration, 'id' | 'registeredDate'>
): PantryRegistration => {
  const newRegistration: PantryRegistration = {
    ...registration,
    id: `reg-${Date.now()}`,
    registeredDate: new Date().toISOString()
  };
  mockPantryRegistrations.push(newRegistration);

  // Update time slot participant count
  const service = mockPantryServices.find(s => s.id === registration.serviceId);
  if (service) {
    const slot = service.timeSlots.find(ts => ts.id === registration.timeSlotId);
    if (slot) {
      slot.currentParticipants += 1;
    }
  }

  return newRegistration;
};

export const updatePantryRegistration = (
  id: string,
  updates: Partial<PantryRegistration>
): PantryRegistration | undefined => {
  const index = mockPantryRegistrations.findIndex(reg => reg.id === id);
  if (index !== -1) {
    mockPantryRegistrations[index] = {
      ...mockPantryRegistrations[index],
      ...updates
    };
    return mockPantryRegistrations[index];
  }
  return undefined;
};

export const cancelPantryRegistration = (id: string): boolean => {
  const registration = mockPantryRegistrations.find(reg => reg.id === id);
  if (registration && registration.status === 'scheduled') {
    registration.status = 'cancelled';

    // Update time slot participant count
    const service = mockPantryServices.find(s => s.id === registration.serviceId);
    if (service) {
      const slot = service.timeSlots.find(ts => ts.id === registration.timeSlotId);
      if (slot && slot.currentParticipants > 0) {
        slot.currentParticipants -= 1;
      }
    }

    return true;
  }
  return false;
};

export const getAvailableTimeSlots = (
  serviceId: string,
  date: string
): TimeSlot[] => {
  const service = mockPantryServices.find(s => s.id === serviceId);
  if (!service || !service.isActive) return [];

  const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'lowercase' });
  if (!service.availableDays.includes(dayOfWeek)) return [];

  // Return slots that aren't full
  return service.timeSlots.filter(slot =>
    slot.currentParticipants < slot.maxParticipants
  );
};

export const getUserPantryMetrics = (userId: string): PantryMetrics => {
  // In a real app, this would calculate metrics based on user's history
  return mockPantryMetrics;
};