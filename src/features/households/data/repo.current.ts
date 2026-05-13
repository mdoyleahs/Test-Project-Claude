/**
 * Current Household Repository Implementation
 * Switches between mock and Django based on environment variable
 */

import type { IHouseholdRepository } from './repo.interface';
import { MockHouseholdRepository } from './repo.mock';
import { DjangoHouseholdRepository } from './repo.django';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

export const householdRepository: IHouseholdRepository = useMock
  ? new MockHouseholdRepository()
  : new DjangoHouseholdRepository();
