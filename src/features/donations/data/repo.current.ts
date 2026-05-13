/**
 * Current Repository Implementation for Donations
 * Switches between mock and Django based on environment variable
 */

import type { IDonationsRepository } from './repo.interface';
import { MockDonationsRepository } from './repo.mock';
import { DjangoDonationsRepository } from './repo.django';

function getRepository(): IDonationsRepository {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

  if (useMock) {
    console.log('[DonationsRepo] Using mock repository');
    return new MockDonationsRepository();
  }

  console.log('[DonationsRepo] Using Django repository');
  return new DjangoDonationsRepository();
}

let repositoryInstance: IDonationsRepository | null = null;

export function getDonationsRepository(): IDonationsRepository {
  if (!repositoryInstance) {
    repositoryInstance = getRepository();
  }
  return repositoryInstance;
}

export function resetRepository(): void {
  repositoryInstance = null;
}

export const donationsRepository = getDonationsRepository();