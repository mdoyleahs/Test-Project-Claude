import { Mission, MissionFilter } from '../types';

export interface MissionRepository {
  list(filter?: MissionFilter): Promise<Mission[]>;
  get(id: string): Promise<Mission | null>;
}