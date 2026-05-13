/**
 * Current Repository Implementation for Events
 * Switches between mock and Django based on environment variable
 */

import type { IEventsRepository } from './repo.interface';
import { MockEventsRepository } from './repo.mock';
import { DjangoEventsRepository } from './repo.django';

function getRepository(): IEventsRepository {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

  if (useMock) {
    console.log('[EventsRepo] Using mock repository');
    return new MockEventsRepository();
  }

  console.log('[EventsRepo] Using Django repository');
  return new DjangoEventsRepository();
}

let repositoryInstance: IEventsRepository | null = null;

export function getEventsRepository(): IEventsRepository {
  if (!repositoryInstance) {
    repositoryInstance = getRepository();
  }
  return repositoryInstance;
}

export function resetRepository(): void {
  repositoryInstance = null;
}

export const eventsRepository = getEventsRepository();