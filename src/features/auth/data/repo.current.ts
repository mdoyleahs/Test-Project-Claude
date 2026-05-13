import { IAuthRepository } from './repo.interface';
import { MockAuthRepository } from './repo.mock';
import { DjangoAuthRepository } from './repo.django';

/**
 * Current Auth Repository Implementation
 * Switches between mock and Django based on environment
 */
const useMock = import.meta.env.VITE_USE_MOCK === 'true';

export const authRepository: IAuthRepository = useMock
  ? new MockAuthRepository()
  : new DjangoAuthRepository();

export default authRepository;