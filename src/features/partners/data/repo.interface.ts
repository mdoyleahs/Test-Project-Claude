/**
 * Partners Repository Interface
 * Defines the contract for partner data operations
 */

import type { Partner, PartnerFormData } from '../types';

export interface IPartnerRepository {
  // Partner operations
  list(): Promise<Partner[]>;
  get(id: string): Promise<Partner | null>;
  create(data: PartnerFormData): Promise<Partner>;
  update(id: string, data: Partial<PartnerFormData>): Promise<Partner>;
  delete(id: string): Promise<void>;

  // Partnership application operations
  submitPartnershipApplication(data: PartnerFormData): Promise<{ success: boolean; message: string }>;
  getActivePartners(): Promise<Partner[]>;
}

export class RepositoryError extends Error {
  constructor(
    message: string,
    public code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UNAUTHORIZED' | 'UNKNOWN',
    public details?: any
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}