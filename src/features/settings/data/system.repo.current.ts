/**
 * Current System Settings Repository
 * Always uses Django implementation (no mock for system settings)
 */

import { djangoSystemSettingsRepository } from './system.repo.django';

export const systemSettingsRepository = djangoSystemSettingsRepository;
