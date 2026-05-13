import { LocationRepository } from './repo.interface';
import { mockLocationRepository } from './repo.mock';
import { djangoLocationRepository } from './repo.django';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

export const locationRepository: LocationRepository = useMock
  ? mockLocationRepository
  : djangoLocationRepository;