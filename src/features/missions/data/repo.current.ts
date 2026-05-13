import { MissionRepository } from './repo.interface';
import { MockMissionRepository } from './repo.mock';
import { DjangoMissionRepository } from './repo.django';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

export const missionRepository: MissionRepository = useMock
  ? new MockMissionRepository()
  : new DjangoMissionRepository();