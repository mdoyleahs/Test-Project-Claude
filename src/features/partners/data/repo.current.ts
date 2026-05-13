/**
 * Current Partners Repository
 * Switches between mock and Django based on environment variable
 */

import type { IPartnerRepository } from './repo.interface';
import { MockPartnerRepository } from './repo.mock';
import { DjangoPartnerRepository } from './repo.django';

function getRepository(): IPartnerRepository {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

  if (useMock) {
    console.log('[PartnerRepo] Using mock repository');
    return new MockPartnerRepository();
  }

  console.log('[PartnerRepo] Using Django repository');
  return new DjangoPartnerRepository();
}

let repositoryInstance: IPartnerRepository | null = null;

export function getPartnerRepository(): IPartnerRepository {
  if (!repositoryInstance) {
    repositoryInstance = getRepository();
  }
  return repositoryInstance;
}

export function resetRepository(): void {
  repositoryInstance = null;
}

export const partnerRepository = getPartnerRepository();