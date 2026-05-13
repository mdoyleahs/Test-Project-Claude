/**
 * Mock Contact Repository
 * Used for development when VITE_USE_MOCK=true
 */

import type { ContactRepository } from './repo.interface';
import type {
  ContactFormData,
  ContactSubmissionResponse,
  ContactInquiry,
  ContactInquiryListItem,
  UpdateInquiryRequest,
  RespondInquiryRequest,
} from '../types';

// Mock data storage
const mockInquiries: ContactInquiry[] = [
  {
    id: '1',
    person: {
      id: 'person-1',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      phone: '(555) 123-4567',
      date_of_birth: null,
      gender: 'male',
    },
    address: {
      id: 'address-1',
      address_type: 'persons_address',
      street: '123 Main St',
      line_2: 'Apt 4B',
      city: 'Kansas City',
      state: 'MO',
      zip: '64101',
      country: 'USA',
    },
    preferred_contact_method: 'email',
    best_time_to_contact: 'morning',
    message: 'I would like more information about your volunteer programs.',
    status: 'new',
    consent_given: true,
    captcha_verified: false,
    notes: null,
    contacted_by: null,
    contacted_by_name: null,
    contacted_at: null,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    person: {
      id: 'person-2',
      first_name: 'Jane',
      last_name: 'Smith',
      email: 'jane.smith@example.com',
      phone: '(555) 987-6543',
      date_of_birth: null,
      gender: 'female',
    },
    address: {
      id: 'address-2',
      address_type: 'persons_address',
      street: '456 Oak Ave',
      line_2: null,
      city: 'Kansas City',
      state: 'MO',
      zip: '64110',
      country: 'USA',
    },
    preferred_contact_method: 'phone',
    best_time_to_contact: 'afternoon',
    message: 'How can I donate to support your mission?',
    status: 'in_progress',
    consent_given: true,
    captcha_verified: false,
    notes: 'Called and left voicemail',
    contacted_by: 'admin-1',
    contacted_by_name: 'Admin User',
    contacted_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    person: {
      id: 'person-3',
      first_name: 'Michael',
      last_name: 'Johnson',
      email: null,
      phone: '(555) 555-1234',
      date_of_birth: null,
      gender: 'male',
    },
    address: {
      id: 'address-3',
      address_type: 'persons_address',
      street: '789 Elm Street',
      line_2: null,
      city: 'Kansas City',
      state: 'MO',
      zip: '64111',
      country: 'USA',
    },
    preferred_contact_method: 'text',
    best_time_to_contact: 'evening',
    message: 'I need assistance with food pantry services.',
    status: 'responded',
    consent_given: true,
    captcha_verified: false,
    notes: 'Provided information about pantry hours and location. Scheduled appointment.',
    contacted_by: 'admin-1',
    contacted_by_name: 'Admin User',
    contacted_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

class MockContactRepository implements ContactRepository {
  async submitContactForm(data: ContactFormData): Promise<ContactSubmissionResponse> {
    console.log('📧 Mock Contact Form Submission:', data);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Person:', {
      name: `${data.first_name} ${data.last_name}`,
      email: data.email,
      phone: data.phone || 'Not provided',
    });
    console.log('Address:', {
      street: data.street,
      line_2: data.line_2 || 'N/A',
      city: data.city,
      state: data.state,
      zip: data.zip,
      country: data.country,
    });
    console.log('Contact Preferences:', {
      method: data.preferred_contact_method,
      time: data.best_time_to_contact,
    });
    console.log('Message:', data.message);
    console.log('Consent Given:', data.consent_given);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Simulate 90% success rate for testing error handling
    const shouldSucceed = Math.random() > 0.1;

    if (!shouldSucceed) {
      throw new Error('Mock error: Unable to submit contact form. Please try again.');
    }

    // Add to mock data
    const newInquiry: ContactInquiry = {
      id: `mock-${Date.now()}`,
      person: {
        id: `person-${Date.now()}`,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email || null,
        phone: data.phone || null,
        date_of_birth: null,
        gender: null,
      },
      address: {
        id: `address-${Date.now()}`,
        address_type: 'persons_address',
        street: data.street,
        line_2: data.line_2 || null,
        city: data.city,
        state: data.state,
        zip: data.zip,
        country: data.country,
      },
      preferred_contact_method: data.preferred_contact_method,
      best_time_to_contact: data.best_time_to_contact,
      message: data.message,
      status: 'new',
      consent_given: data.consent_given,
      captcha_verified: false,
      notes: null,
      contacted_by: null,
      contacted_by_name: null,
      contacted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockInquiries.unshift(newInquiry);

    return {
      success: true,
      message: 'Thank you for contacting us! We will get back to you soon. (Mock submission)',
      inquiry_id: newInquiry.id,
    };
  }

  async getInquiries(filters?: { status?: string; preferred_contact_method?: string }): Promise<ContactInquiryListItem[]> {
    console.log('📋 Mock: Fetching inquiries with filters:', filters);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    let filtered = [...mockInquiries];

    if (filters?.status) {
      filtered = filtered.filter((i) => i.status === filters.status);
    }

    if (filters?.preferred_contact_method) {
      filtered = filtered.filter((i) => i.preferred_contact_method === filters.preferred_contact_method);
    }

    return filtered.map((inquiry) => ({
      id: inquiry.id,
      full_name: `${inquiry.person.first_name} ${inquiry.person.last_name}`,
      email: inquiry.person.email,
      phone: inquiry.person.phone,
      full_address: `${inquiry.address.street}, ${inquiry.address.city}, ${inquiry.address.state} ${inquiry.address.zip}`,
      preferred_contact_method: inquiry.preferred_contact_method,
      best_time_to_contact: inquiry.best_time_to_contact,
      message: inquiry.message,
      status: inquiry.status,
      contacted_by_name: inquiry.contacted_by_name,
      contacted_at: inquiry.contacted_at,
      created_at: inquiry.created_at,
    }));
  }

  async getInquiryById(inquiryId: string): Promise<ContactInquiry> {
    console.log('🔍 Mock: Fetching inquiry by ID:', inquiryId);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const inquiry = mockInquiries.find((i) => i.id === inquiryId);

    if (!inquiry) {
      throw new Error(`Inquiry with ID ${inquiryId} not found`);
    }

    return inquiry;
  }

  async updateInquiry(inquiryId: string, data: UpdateInquiryRequest): Promise<ContactInquiry> {
    console.log('✏️ Mock: Updating inquiry:', inquiryId, data);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 700));

    const inquiry = mockInquiries.find((i) => i.id === inquiryId);

    if (!inquiry) {
      throw new Error(`Inquiry with ID ${inquiryId} not found`);
    }

    // Update fields
    if (data.status) inquiry.status = data.status;
    if (data.notes !== undefined) inquiry.notes = data.notes;
    if (data.contacted_by) inquiry.contacted_by = data.contacted_by;
    if (data.contacted_at) inquiry.contacted_at = data.contacted_at;

    inquiry.updated_at = new Date().toISOString();

    return inquiry;
  }

  async respondToInquiry(inquiryId: string, data?: RespondInquiryRequest): Promise<ContactInquiry> {
    console.log('✅ Mock: Responding to inquiry:', inquiryId, data);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 700));

    const inquiry = mockInquiries.find((i) => i.id === inquiryId);

    if (!inquiry) {
      throw new Error(`Inquiry with ID ${inquiryId} not found`);
    }

    // Mark as responded
    inquiry.status = 'responded';
    inquiry.contacted_by = 'current-user-id';
    inquiry.contacted_by_name = 'Current User';
    inquiry.contacted_at = new Date().toISOString();
    if (data?.notes) inquiry.notes = data.notes;
    inquiry.updated_at = new Date().toISOString();

    return inquiry;
  }

  async deleteInquiry(inquiryId: string): Promise<{ message: string }> {
    console.log('🗑️ Mock: Deleting inquiry:', inquiryId);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const index = mockInquiries.findIndex((i) => i.id === inquiryId);

    if (index === -1) {
      throw new Error(`Inquiry with ID ${inquiryId} not found`);
    }

    mockInquiries.splice(index, 1);

    return {
      message: 'Contact inquiry deleted successfully',
    };
  }
}

export const mockContactRepository = new MockContactRepository();
