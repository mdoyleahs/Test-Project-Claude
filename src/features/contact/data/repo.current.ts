/**
 * Current Contact Repository Implementation
 * Switches between mock and Django implementations based on environment variable
 *
 * Usage:
 * - VITE_USE_MOCK=true  → Uses mock data (development)
 * - VITE_USE_MOCK=false → Uses Django API (production/testing)
 */

import { mockContactRepository } from './repo.mock';
import { djangoContactRepository } from './repo.django';
import type { ContactRepository } from './repo.interface';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

console.log(`🔧 Contact Repository Mode: ${USE_MOCK ? 'MOCK' : 'DJANGO API'}`);

export const contactRepository: ContactRepository = USE_MOCK
  ? mockContactRepository
  : djangoContactRepository;
