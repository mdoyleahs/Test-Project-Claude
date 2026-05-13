/**
 * Django Contact Repository
 * Connects to Django REST API backend
 *
 * PUBLIC endpoints: NO JWT authentication
 * ADMIN endpoints: Uses getAuthHeaders() for JWT authentication
 */

import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';
import type { ContactRepository } from './repo.interface';
import type {
  ContactFormData,
  ContactSubmissionResponse,
  ContactInquiry,
  ContactInquiryListItem,
  UpdateInquiryRequest,
  RespondInquiryRequest,
} from '../types';

class DjangoContactRepository implements ContactRepository {
  private apiUrl = apiUrl; // Use environment-based API URL

  // ============================================================================
  // PUBLIC ENDPOINT - NO AUTHENTICATION
  // ============================================================================

  async submitContactForm(data: ContactFormData): Promise<ContactSubmissionResponse> {
    try {
      console.log('🌐 Submitting contact form to Django backend:', `${this.apiUrl}/api/contact/submit/`);

      const response = await fetch(`${this.apiUrl}/api/contact/submit/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // NO Authorization header - this is a public endpoint
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit contact form';

        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorData.detail || errorMessage;

          // If backend returns field-specific errors
          if (errorData.errors) {
            const fieldErrors = Object.entries(errorData.errors)
              .map(([field, errors]) => `${field}: ${errors}`)
              .join(', ');
            errorMessage = fieldErrors;
          }
        } catch {
          // If response is not JSON, use status text
          errorMessage = `${response.statusText} (${response.status})`;
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();

      console.log('✅ Contact form submitted successfully:', result);

      return {
        success: true,
        message: result.message || 'Thank you for contacting us! We will get back to you soon.',
        inquiry_id: result.inquiry_id || result.id,
      };
    } catch (error) {
      console.error('❌ Error submitting contact form:', error);

      if (error instanceof Error) {
        throw error;
      }

      throw new Error('An unexpected error occurred. Please try again.');
    }
  }

  // ============================================================================
  // ADMIN ENDPOINTS - REQUIRE AUTHENTICATION
  // ============================================================================

  async getInquiries(filters?: { status?: string; preferred_contact_method?: string }): Promise<ContactInquiryListItem[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.preferred_contact_method) params.append('preferred_contact_method', filters.preferred_contact_method);

      const url = `${this.apiUrl}/api/contact/inquiries/${params.toString() ? `?${params.toString()}` : ''}`;

      console.log('🌐 Fetching inquiries from Django:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch inquiries: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Inquiries fetched successfully:', data.length, 'records');

      return data;
    } catch (error) {
      console.error('❌ Error fetching inquiries:', error);
      throw error instanceof Error ? error : new Error('Failed to fetch inquiries');
    }
  }

  async getInquiryById(inquiryId: string): Promise<ContactInquiry> {
    try {
      console.log('🌐 Fetching inquiry by ID from Django:', inquiryId);

      const response = await fetch(`${this.apiUrl}/api/contact/inquiries/${inquiryId}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch inquiry: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Inquiry fetched successfully:', data);

      return data;
    } catch (error) {
      console.error('❌ Error fetching inquiry:', error);
      throw error instanceof Error ? error : new Error('Failed to fetch inquiry');
    }
  }

  async updateInquiry(inquiryId: string, data: UpdateInquiryRequest): Promise<ContactInquiry> {
    try {
      console.log('🌐 Updating inquiry in Django:', inquiryId, data);

      const response = await fetch(`${this.apiUrl}/api/contact/inquiries/${inquiryId}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Failed to update inquiry: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Inquiry updated successfully:', result);

      return result;
    } catch (error) {
      console.error('❌ Error updating inquiry:', error);
      throw error instanceof Error ? error : new Error('Failed to update inquiry');
    }
  }

  async respondToInquiry(inquiryId: string, data?: RespondInquiryRequest): Promise<ContactInquiry> {
    try {
      console.log('🌐 Marking inquiry as responded in Django:', inquiryId, data);

      const response = await fetch(`${this.apiUrl}/api/contact/inquiries/${inquiryId}/respond/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data || {}),
      });

      if (!response.ok) {
        throw new Error(`Failed to respond to inquiry: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Inquiry marked as responded:', result);

      return result;
    } catch (error) {
      console.error('❌ Error responding to inquiry:', error);
      throw error instanceof Error ? error : new Error('Failed to respond to inquiry');
    }
  }

  async deleteInquiry(inquiryId: string): Promise<{ message: string }> {
    try {
      console.log('🌐 Deleting inquiry in Django:', inquiryId);

      const response = await fetch(`${this.apiUrl}/api/contact/inquiries/${inquiryId}/delete/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete inquiry: ${response.statusText}`);
      }

      console.log('✅ Inquiry deleted successfully');

      return {
        message: 'Contact inquiry deleted successfully',
      };
    } catch (error) {
      console.error('❌ Error deleting inquiry:', error);
      throw error instanceof Error ? error : new Error('Failed to delete inquiry');
    }
  }
}

export const djangoContactRepository = new DjangoContactRepository();
