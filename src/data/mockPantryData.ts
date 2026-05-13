export interface PantryAppointment {
  id: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  userAddress: string;
  householdSize: number;
  pantryType: 'food' | 'clothing';
  appointmentDate: string;
  appointmentTime: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  checkInTime?: string;
  checkOutTime?: string;
  itemsReceived?: Array<{
    name: string;
    quantity: number;
    category: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface PantrySettings {
  id: string;
  pantryType: 'food' | 'clothing';
  isActive: boolean;
  maxAppointmentsPerDay: number;
  maxHouseholdSize: number;
  operatingDays: string[];
  operatingHours: {
    start: string;
    end: string;
  };
  timeSlotDuration: number; // in minutes
  bufferTime: number; // in minutes between appointments
  requiresProofOfAddress: boolean;
  requiresIdVerification: boolean;
  allowWalkIns: boolean;
  notificationSettings: {
    sendReminders: boolean;
    reminderHours: number;
    sendConfirmations: boolean;
  };
}

// Mock data storage
let mockAppointments: PantryAppointment[] = [
  {
    id: 'apt-1',
    userName: 'John Doe',
    userEmail: 'john@example.com',
    userPhone: '555-0100',
    userAddress: '123 Main St, City, ST 12345',
    householdSize: 4,
    pantryType: 'food',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '10:00',
    status: 'scheduled',
    notes: 'Dietary restrictions: vegetarian',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'apt-2',
    userName: 'Jane Smith',
    userEmail: 'jane@example.com',
    userPhone: '555-0101',
    userAddress: '456 Oak Ave, City, ST 12345',
    householdSize: 2,
    pantryType: 'clothing',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '14:00',
    status: 'scheduled',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'apt-3',
    userName: 'Bob Wilson',
    userEmail: 'bob@example.com',
    userPhone: '555-0102',
    userAddress: '789 Pine Rd, City, ST 12345',
    householdSize: 3,
    pantryType: 'food',
    appointmentDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    appointmentTime: '11:00',
    status: 'completed',
    checkInTime: '10:55',
    checkOutTime: '11:15',
    itemsReceived: [
      { name: 'Rice', quantity: 2, category: 'Grains' },
      { name: 'Beans', quantity: 3, category: 'Protein' },
      { name: 'Vegetables', quantity: 5, category: 'Produce' },
    ],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

let mockSettings: PantrySettings[] = [
  {
    id: 'settings-food',
    pantryType: 'food',
    isActive: true,
    maxAppointmentsPerDay: 20,
    maxHouseholdSize: 10,
    operatingDays: ['monday', 'wednesday', 'friday'],
    operatingHours: {
      start: '09:00',
      end: '17:00',
    },
    timeSlotDuration: 30,
    bufferTime: 15,
    requiresProofOfAddress: true,
    requiresIdVerification: true,
    allowWalkIns: false,
    notificationSettings: {
      sendReminders: true,
      reminderHours: 24,
      sendConfirmations: true,
    },
  },
  {
    id: 'settings-clothing',
    pantryType: 'clothing',
    isActive: true,
    maxAppointmentsPerDay: 15,
    maxHouseholdSize: 8,
    operatingDays: ['tuesday', 'thursday', 'saturday'],
    operatingHours: {
      start: '10:00',
      end: '16:00',
    },
    timeSlotDuration: 45,
    bufferTime: 15,
    requiresProofOfAddress: false,
    requiresIdVerification: true,
    allowWalkIns: true,
    notificationSettings: {
      sendReminders: true,
      reminderHours: 48,
      sendConfirmations: true,
    },
  },
];

// API functions
export const getPantryAppointments = (): PantryAppointment[] => {
  return [...mockAppointments];
};

export const getPantryAppointment = (id: string): PantryAppointment | undefined => {
  return mockAppointments.find(apt => apt.id === id);
};

export const createPantryAppointment = (
  appointment: Omit<PantryAppointment, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): PantryAppointment => {
  const newAppointment: PantryAppointment = {
    ...appointment,
    id: `apt-${Date.now()}`,
    status: 'scheduled',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockAppointments.push(newAppointment);
  return newAppointment;
};

export const updatePantryAppointment = (
  id: string,
  updates: Partial<PantryAppointment>
): PantryAppointment | undefined => {
  const index = mockAppointments.findIndex(apt => apt.id === id);
  if (index !== -1) {
    mockAppointments[index] = {
      ...mockAppointments[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return mockAppointments[index];
  }
  return undefined;
};

export const deletePantryAppointment = (id: string): boolean => {
  const index = mockAppointments.findIndex(apt => apt.id === id);
  if (index !== -1) {
    mockAppointments.splice(index, 1);
    return true;
  }
  return false;
};

export const getPantrySettings = (): PantrySettings[] => {
  return [...mockSettings];
};

export const getPantrySetting = (pantryType: 'food' | 'clothing'): PantrySettings | undefined => {
  return mockSettings.find(setting => setting.pantryType === pantryType);
};

export const updatePantrySettings = (
  settings: PantrySettings | PantrySettings[]
): void => {
  if (Array.isArray(settings)) {
    settings.forEach(setting => {
      const index = mockSettings.findIndex(s => s.id === setting.id);
      if (index !== -1) {
        mockSettings[index] = setting;
      }
    });
  } else {
    const index = mockSettings.findIndex(s => s.id === settings.id);
    if (index !== -1) {
      mockSettings[index] = settings;
    }
  }
};

// Utility functions
export const getAvailableTimeSlots = (
  date: Date,
  pantryType: 'food' | 'clothing'
): string[] => {
  const settings = getPantrySetting(pantryType);
  if (!settings) return [];

  const slots: string[] = [];
  const [startHour, startMinute] = settings.operatingHours.start.split(':').map(Number);
  const [endHour, endMinute] = settings.operatingHours.end.split(':').map(Number);

  const startTime = new Date(date);
  startTime.setHours(startHour, startMinute, 0, 0);

  const endTime = new Date(date);
  endTime.setHours(endHour, endMinute, 0, 0);

  const slotDuration = settings.timeSlotDuration + settings.bufferTime;

  while (startTime < endTime) {
    const timeString = startTime.toTimeString().slice(0, 5);

    // Check if slot is already booked
    const dateString = date.toISOString().split('T')[0];
    const isBooked = mockAppointments.some(
      apt =>
        apt.appointmentDate === dateString &&
        apt.appointmentTime === timeString &&
        apt.pantryType === pantryType &&
        apt.status !== 'cancelled'
    );

    if (!isBooked) {
      slots.push(timeString);
    }

    startTime.setMinutes(startTime.getMinutes() + slotDuration);
  }

  return slots;
};

export const checkAppointmentAvailability = (
  date: Date,
  pantryType: 'food' | 'clothing'
): boolean => {
  const settings = getPantrySetting(pantryType);
  if (!settings || !settings.isActive) return false;

  const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'lowercase' });
  if (!settings.operatingDays.includes(dayOfWeek)) return false;

  const dateString = date.toISOString().split('T')[0];
  const appointmentsOnDate = mockAppointments.filter(
    apt =>
      apt.appointmentDate === dateString &&
      apt.pantryType === pantryType &&
      apt.status !== 'cancelled'
  );

  return appointmentsOnDate.length < settings.maxAppointmentsPerDay;
};