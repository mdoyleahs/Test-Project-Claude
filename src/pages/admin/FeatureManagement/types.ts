export interface Feature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  cost: number;
}

export interface FeatureManagementState {
  features: Feature[];
  totalCost: number;
}
