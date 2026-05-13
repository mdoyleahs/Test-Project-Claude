/**
 * Volunteer Opportunities Repository Interface
 * Defines the contract for data operations
 */

import type {
  VolunteerOpportunity,
  CreateVolunteerOpportunityDTO,
  UpdateVolunteerOpportunityDTO,
  VolunteerOpportunityFilters,
  VolunteerOpportunityResponse,
  VolunteerOpportunityListResponse,
  CreateVolunteerRegistrationDTO,
  VolunteerRegistrationResponse
} from '../types';

export interface IVolunteerOpportunityRepository {
  // Opportunity operations
  list(filters?: VolunteerOpportunityFilters): Promise<VolunteerOpportunityListResponse>;
  get(id: string): Promise<VolunteerOpportunityResponse>;
  create(data: CreateVolunteerOpportunityDTO): Promise<VolunteerOpportunityResponse>;
  update(data: UpdateVolunteerOpportunityDTO): Promise<VolunteerOpportunityResponse>;
  remove(id: string): Promise<{ success: boolean; message?: string }>;

  // Registration operations
  register(data: CreateVolunteerRegistrationDTO): Promise<VolunteerRegistrationResponse>;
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