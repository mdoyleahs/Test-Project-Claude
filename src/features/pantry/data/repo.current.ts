import { PantryRepository } from './repo.interface';
import { MockPantryRepository } from './repo.mock';
import { DjangoPantryRepository } from './repo.django';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

export const pantryRepository: PantryRepository = useMock
  ? new MockPantryRepository()
  : new DjangoPantryRepository();