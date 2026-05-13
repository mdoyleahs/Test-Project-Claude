/**
 * Repository switcher for user settings.
 * Switches between mock and Django implementations based on environment.
 */

import { UserSettingsRepository } from './repo.interface';
import { mockUserSettingsRepository } from './repo.mock';
import { djangoUserSettingsRepository } from './repo.django';

// Check environment variable to determine which implementation to use
const useMockData = import.meta.env.VITE_USE_MOCK === 'true';

export const userSettingsRepository: UserSettingsRepository = useMockData
  ? mockUserSettingsRepository
  : djangoUserSettingsRepository;

// Export for debugging purposes
export const currentImplementation = useMockData ? 'mock' : 'django';