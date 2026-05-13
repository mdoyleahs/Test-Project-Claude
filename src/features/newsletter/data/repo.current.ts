import { NewsletterRepository } from './repo.interface';
import { mockNewsletterRepository } from './repo.mock';
import { djangoNewsletterRepository } from './repo.django';

const useMockData = import.meta.env.VITE_USE_MOCK === 'true';

export const newsletterRepository: NewsletterRepository = useMockData
  ? mockNewsletterRepository
  : djangoNewsletterRepository;