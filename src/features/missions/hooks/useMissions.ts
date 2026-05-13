import { useQuery } from '@tanstack/react-query';
import { missionRepository } from '../data/repo.current';
import { MissionFilter } from '../types';

const QUERY_KEY = 'missions';

export function useMissions(filter?: MissionFilter) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', filter],
    queryFn: () => missionRepository.list(filter),
  });
}

export function useMission(id: string) {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => missionRepository.get(id),
    enabled: !!id,
  });
}