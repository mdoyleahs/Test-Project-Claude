/**
 * Current Repository Implementation for Media
 * Switches between mock and Django based on environment variable
 */

import type { IMediaRepository } from './repo.interface';
import { MockMediaRepository } from './repo.mock';
import { DjangoMediaRepository } from './repo.django';

function getRepository(): IMediaRepository {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

  if (useMock) {
    console.log('[MediaRepo] Using mock repository');
    return new MockMediaRepository();
  }

  console.log('[MediaRepo] Using Django repository');
  return new DjangoMediaRepository();
}

let repositoryInstance: IMediaRepository | null = null;

export function getMediaRepository(): IMediaRepository {
  if (!repositoryInstance) {
    repositoryInstance = getRepository();
  }
  return repositoryInstance;
}

export function resetRepository(): void {
  repositoryInstance = null;
}

export const mediaRepository = getMediaRepository();
