import { WaiverTemplate, WaiverSubmission, WaiverField } from '@/types/waiver';

// Mock waiver templates data
const mockWaiverTemplates: WaiverTemplate[] = [
  {
    id: 'waiver-1',
    name: 'Adult Volunteer Waiver',
    waiver_type: 'adult',
    description: 'Standard liability waiver for adult volunteers',
    document_url: '/mock-documents/adult-volunteer-waiver.pdf',
    document_type: 'pdf',
    fields: [
      {
        id: 'field-1',
        type: 'volunteer_name',
        x: 100,
        y: 200,
        width: 200,
        height: 30,
        page: 1,
        required: true,
        label: 'Volunteer Name'
      },
      {
        id: 'field-2',
        type: 'volunteer_birthday',
        x: 100,
        y: 250,
        width: 150,
        height: 30,
        page: 1,
        required: true,
        label: 'Date of Birth'
      },
      {
        id: 'field-3',
        type: 'signature',
        x: 100,
        y: 500,
        width: 200,
        height: 50,
        page: 2,
        required: true,
        label: 'Signature'
      },
      {
        id: 'field-4',
        type: 'signature_date',
        x: 350,
        y: 500,
        width: 100,
        height: 30,
        page: 2,
        required: true,
        label: 'Date'
      }
    ],
    created_at: new Date('2024-01-01').toISOString(),
    updated_at: new Date('2024-01-01').toISOString(),
    is_active: true,
    order_index: 0
  },
  {
    id: 'waiver-2',
    name: 'Minor Volunteer Waiver',
    waiver_type: 'minor',
    description: 'Liability waiver for volunteers under 18 years old',
    document_url: '/mock-documents/minor-volunteer-waiver.pdf',
    document_type: 'pdf',
    fields: [
      {
        id: 'field-5',
        type: 'child_name',
        x: 100,
        y: 200,
        width: 200,
        height: 30,
        page: 1,
        required: true,
        label: 'Child Name'
      },
      {
        id: 'field-6',
        type: 'child_birthday',
        x: 100,
        y: 250,
        width: 150,
        height: 30,
        page: 1,
        required: true,
        label: 'Child Date of Birth'
      },
      {
        id: 'field-7',
        type: 'volunteer_name',
        x: 100,
        y: 300,
        width: 200,
        height: 30,
        page: 1,
        required: true,
        label: 'Parent/Guardian Name'
      },
      {
        id: 'field-8',
        type: 'signature',
        x: 100,
        y: 500,
        width: 200,
        height: 50,
        page: 2,
        required: true,
        label: 'Parent/Guardian Signature'
      },
      {
        id: 'field-9',
        type: 'signature_date',
        x: 350,
        y: 500,
        width: 100,
        height: 30,
        page: 2,
        required: true,
        label: 'Date'
      }
    ],
    created_at: new Date('2024-01-01').toISOString(),
    updated_at: new Date('2024-01-01').toISOString(),
    is_active: true,
    order_index: 1
  },
  {
    id: 'waiver-3',
    name: 'Event Participation Waiver',
    waiver_type: 'adult',
    description: 'Special event participation and photo release waiver',
    document_url: '/mock-documents/event-participation-waiver.pdf',
    document_type: 'pdf',
    fields: [
      {
        id: 'field-10',
        type: 'volunteer_name',
        x: 100,
        y: 200,
        width: 200,
        height: 30,
        page: 1,
        required: true,
        label: 'Participant Name'
      },
      {
        id: 'field-11',
        type: 'initials',
        x: 50,
        y: 350,
        width: 50,
        height: 30,
        page: 1,
        required: true,
        label: 'Photo Release Initials'
      },
      {
        id: 'field-12',
        type: 'signature',
        x: 100,
        y: 600,
        width: 200,
        height: 50,
        page: 2,
        required: true,
        label: 'Signature'
      }
    ],
    created_at: new Date('2024-02-01').toISOString(),
    updated_at: new Date('2024-02-01').toISOString(),
    is_active: true,
    order_index: 2
  }
];

// Mock waiver submissions data
let mockWaiverSubmissions: WaiverSubmission[] = [
  {
    id: 'submission-1',
    template_id: 'waiver-1',
    volunteer_id: 'volunteer-1',
    field_values: {
      'field-1': 'John Doe',
      'field-2': '1990-05-15',
      'field-3': 'data:image/png;base64,mockSignature',
      'field-4': new Date('2024-03-01').toISOString()
    },
    signature_data: 'data:image/png;base64,mockSignature',
    submitted_at: new Date('2024-03-01T10:30:00').toISOString(),
    ip_address: '192.168.1.100',
    user_agent: 'Mozilla/5.0'
  },
  {
    id: 'submission-2',
    template_id: 'waiver-2',
    volunteer_id: 'volunteer-2',
    field_values: {
      'field-5': 'Sarah Smith',
      'field-6': '2008-08-20',
      'field-7': 'Mary Smith',
      'field-8': 'data:image/png;base64,mockSignature2',
      'field-9': new Date('2024-03-02').toISOString()
    },
    signature_data: 'data:image/png;base64,mockSignature2',
    submitted_at: new Date('2024-03-02T14:45:00').toISOString(),
    ip_address: '192.168.1.101',
    user_agent: 'Mozilla/5.0'
  }
];

// Mock waiver service implementation
export const mockWaiverServiceImpl = {
  async getWaivers(): Promise<WaiverTemplate[]> {
    // Simulate async behavior
    await new Promise(resolve => setTimeout(resolve, 100));
    return [...mockWaiverTemplates];
  },

  async getWaiverById(id: string): Promise<WaiverTemplate | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockWaiverTemplates.find(w => w.id === id) || null;
  },

  async createWaiver(waiver: Omit<WaiverTemplate, 'id' | 'created_at' | 'updated_at'>): Promise<WaiverTemplate> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const newWaiver: WaiverTemplate = {
      ...waiver,
      id: `waiver-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    mockWaiverTemplates.push(newWaiver);
    return newWaiver;
  },

  async updateWaiver(id: string, updates: Partial<WaiverTemplate>): Promise<WaiverTemplate | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const index = mockWaiverTemplates.findIndex(w => w.id === id);
    if (index !== -1) {
      mockWaiverTemplates[index] = {
        ...mockWaiverTemplates[index],
        ...updates,
        updated_at: new Date().toISOString()
      };
      return mockWaiverTemplates[index];
    }
    return null;
  },

  async deleteWaiver(id: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const index = mockWaiverTemplates.findIndex(w => w.id === id);
    if (index !== -1) {
      mockWaiverTemplates.splice(index, 1);
      return true;
    }
    return false;
  },

  async submitWaiver(submission: Omit<WaiverSubmission, 'id' | 'submitted_at'>): Promise<WaiverSubmission> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const newSubmission: WaiverSubmission = {
      ...submission,
      id: `submission-${Date.now()}`,
      submitted_at: new Date().toISOString()
    };
    mockWaiverSubmissions.push(newSubmission);
    return newSubmission;
  },

  async getWaiverSubmissions(volunteerId?: string): Promise<WaiverSubmission[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    if (volunteerId) {
      return mockWaiverSubmissions.filter(s => s.volunteer_id === volunteerId);
    }
    return [...mockWaiverSubmissions];
  },

  async reorderWaivers(waiverIds: string[]): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    waiverIds.forEach((id, index) => {
      const waiver = mockWaiverTemplates.find(w => w.id === id);
      if (waiver) {
        waiver.order_index = index;
      }
    });
  }
};

// Export mock data for testing purposes
export const getMockWaiverTemplates = () => [...mockWaiverTemplates];
export const getMockWaiverSubmissions = () => [...mockWaiverSubmissions];

// Mock Newsletter Service Implementation
export const mockNewsletterServiceImpl = {
  async getNewsletters() {
    await new Promise(resolve => setTimeout(resolve, 100));
    return [
      {
        id: 'newsletter-1',
        name: 'Monthly Newsletter',
        subject: 'Monthly Update - KC Dream Center',
        previewText: 'Check out what we accomplished this month',
        fromName: 'KC Dream Center',
        fromEmail: 'newsletter@kcdreamcenter.org',
        replyTo: 'info@kcdreamcenter.org',
        status: 'sent',
        sentAt: new Date(Date.now() - 2592000000).toISOString(),
        content: [],
        template: 'default',
        recipientCount: 1250,
        createdAt: new Date(Date.now() - 2678400000).toISOString(),
        updatedAt: new Date(Date.now() - 2592000000).toISOString(),
        createdBy: 'admin'
      },
      {
        id: 'newsletter-2',
        name: 'Weekly Update',
        subject: 'This Week at KC Dream Center',
        fromName: 'KC Dream Center',
        fromEmail: 'newsletter@kcdreamcenter.org',
        replyTo: 'info@kcdreamcenter.org',
        status: 'draft',
        content: [],
        template: 'weekly',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'admin'
      }
    ];
  },

  async getNewsletterById(id: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    const newsletters = await this.getNewsletters();
    return newsletters.find(n => n.id === id) || null;
  },

  async createNewsletter(newsletter: any) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      ...newsletter,
      id: `newsletter-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft'
    };
  },

  async updateNewsletter(id: string, updates: any) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      id,
      ...updates,
      updatedAt: new Date().toISOString()
    };
  },

  async deleteNewsletter(id: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return true;
  },

  async sendNewsletter(id: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      id,
      status: 'sent',
      sentAt: new Date().toISOString()
    };
  },

  async getSubscribers() {
    await new Promise(resolve => setTimeout(resolve, 100));
    return [
      {
        id: 'sub-1',
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'subscribed',
        subscribedAt: new Date(Date.now() - 7776000000).toISOString()
      },
      {
        id: 'sub-2',
        email: 'jane@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        status: 'subscribed',
        subscribedAt: new Date(Date.now() - 5184000000).toISOString()
      }
    ];
  }
};

// Mock Pantry Service Implementation
export const mockPantryServiceImpl = {
  async getPantryServices() {
    await new Promise(resolve => setTimeout(resolve, 100));
    return [
      {
        id: 'pantry-1',
        name: 'Food Pantry',
        type: 'food',
        description: 'Weekly food distribution',
        location: 'Main Building',
        address: '123 Main St',
        availableDays: ['monday', 'wednesday', 'friday'],
        timeSlots: [],
        requirements: ['Photo ID required'],
        maxParticipantsPerSlot: 20,
        isActive: true,
        contactPerson: 'Jane Smith',
        contactPhone: '555-0100'
      }
    ];
  },

  async getPantryRegistrations(userId?: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return [];
  },

  async createPantryRegistration(registration: any) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      ...registration,
      id: `reg-${Date.now()}`,
      registeredDate: new Date().toISOString()
    };
  },

  async cancelPantryRegistration(id: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return true;
  }
};

// Mock App Settings Service Implementation
export const mockAppSettingsServiceImpl = {
  async getSettings() {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      id: 'settings-1',
      organizationName: 'KC Dream Center',
      organizationEmail: 'info@kcdreamcenter.org',
      organizationPhone: '555-0100',
      organizationAddress: '123 Main St, Kansas City, MO',
      theme: {
        primaryColor: '#2563eb',
        secondaryColor: '#10b981',
        accentColor: '#f59e0b',
        darkMode: false
      },
      features: {
        donations: true,
        events: true,
        volunteer: true,
        pantry: true,
        newsletter: true
      },
      socialMedia: {
        facebook: 'https://facebook.com/kcdreamcenter',
        twitter: 'https://twitter.com/kcdreamcenter',
        instagram: 'https://instagram.com/kcdreamcenter'
      },
      updatedAt: new Date().toISOString()
    };
  },

  async updateSettings(updates: any) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      ...updates,
      updatedAt: new Date().toISOString()
    };
  }
};

// Mock Partner Service Implementation
export const mockPartnerServiceImpl = {
  async getPartners() {
    await new Promise(resolve => setTimeout(resolve, 100));
    return [
      {
        id: 'partner-1',
        name: 'Local Food Bank',
        type: 'nonprofit',
        description: 'Partnership for food distribution',
        contactName: 'Mike Johnson',
        contactEmail: 'mike@foodbank.org',
        contactPhone: '555-0200',
        website: 'https://foodbank.org',
        logo: '/images/foodbank-logo.png',
        partnershipType: 'resource_sharing',
        status: 'active',
        startDate: '2020-01-15',
        benefits: ['Food supplies', 'Volunteer support'],
        createdAt: new Date('2020-01-15').toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'partner-2',
        name: 'City Community Services',
        type: 'government',
        description: 'Government partnership for community services',
        contactName: 'Sarah Wilson',
        contactEmail: 'sarah@city.gov',
        contactPhone: '555-0300',
        website: 'https://city.gov/services',
        partnershipType: 'funding',
        status: 'active',
        startDate: '2019-06-01',
        benefits: ['Grant funding', 'Resource access'],
        createdAt: new Date('2019-06-01').toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  },

  async getPartnerById(id: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    const partners = await this.getPartners();
    return partners.find(p => p.id === id) || null;
  },

  async createPartner(partner: any) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      ...partner,
      id: `partner-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active'
    };
  },

  async updatePartner(id: string, updates: any) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      id,
      ...updates,
      updatedAt: new Date().toISOString()
    };
  },

  async deletePartner(id: string) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return true;
  }
};