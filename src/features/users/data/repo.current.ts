import { UserRepository } from './repo.interface';
import { mockUserRepository } from './repo.mock';
import { djangoUserRepository } from './repo.django';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

export const userRepository: UserRepository = useMock
  ? mockUserRepository
  : djangoUserRepository;