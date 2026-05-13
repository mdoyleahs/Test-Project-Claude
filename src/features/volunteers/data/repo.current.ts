/**
 * Current Repository Implementation for Volunteer Opportunities
 * Switches between mock and Django based on environment variable
 */

import type { IVolunteerOpportunityRepository } from './repo.interface';
import { MockVolunteerOpportunityRepository } from './repo.mock';
import { DjangoVolunteerOpportunityRepository } from './repo.django';

function getRepository(): IVolunteerOpportunityRepository {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

  if (useMock) {
    console.log('[VolunteerOpportunityRepo] Using mock repository');
    return new MockVolunteerOpportunityRepository();
  }

  console.log('[VolunteerOpportunityRepo] Using Django repository');
  return new DjangoVolunteerOpportunityRepository();
}

let repositoryInstance: IVolunteerOpportunityRepository | null = null;

export function getVolunteerOpportunityRepository(): IVolunteerOpportunityRepository {
  if (!repositoryInstance) {
    repositoryInstance = getRepository();
  }
  return repositoryInstance;
}

export function resetRepository(): void {
  repositoryInstance = null;
}

export const volunteerOpportunityRepository = getVolunteerOpportunityRepository();