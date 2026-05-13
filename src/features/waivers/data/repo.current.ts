import { WaiverRepository } from './repo.interface';
import { mockWaiverRepository } from './repo.mock';
import { djangoWaiverRepository } from './repo.django';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

export const waiverRepository: WaiverRepository = useMock
  ? mockWaiverRepository
  : djangoWaiverRepository;