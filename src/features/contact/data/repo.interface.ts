/**
 * Contact Repository Interface
 * Defines the contract for contact form data operations
 */

import type {
  ContactFormData,
  ContactSubmissionResponse,
  ContactInquiry,
  ContactInquiryListItem,
  UpdateInquiryRequest,
  RespondInquiryRequest,
} from '../types';

export interface ContactRepository {
  /**
   * Submit a contact form inquiry (PUBLIC)
   * @param data Contact form data matching backend schema
   * @returns Promise with success status and message
   */
  submitContactForm(data: ContactFormData): Promise<ContactSubmissionResponse>;

  /**
   * Get all contact inquiries (ADMIN)
   * @param filters Optional filters (status, contact_method)
   * @returns Promise with array of inquiries
   */
  getInquiries(filters?: { status?: string; preferred_contact_method?: string }): Promise<ContactInquiryListItem[]>;

  /**
   * Get single inquiry details (ADMIN)
   * @param inquiryId Inquiry UUID
   * @returns Promise with full inquiry details
   */
  getInquiryById(inquiryId: string): Promise<ContactInquiry>;

  /**
   * Update inquiry fields (ADMIN)
   * @param inquiryId Inquiry UUID
   * @param data Fields to update
   * @returns Promise with updated inquiry
   */
  updateInquiry(inquiryId: string, data: UpdateInquiryRequest): Promise<ContactInquiry>;

  /**
   * Mark inquiry as responded (ADMIN)
   * @param inquiryId Inquiry UUID
   * @param data Optional notes
   * @returns Promise with updated inquiry
   */
  respondToInquiry(inquiryId: string, data?: RespondInquiryRequest): Promise<ContactInquiry>;

  /**
   * Delete inquiry (ADMIN)
   * @param inquiryId Inquiry UUID
   * @returns Promise with success message
   */
  deleteInquiry(inquiryId: string): Promise<{ message: string }>;
}
