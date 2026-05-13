// Domain types for Missions
export interface Mission {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface MissionFilter {
  // Filter criteria for missions (can be expanded later)
  title?: string;
}