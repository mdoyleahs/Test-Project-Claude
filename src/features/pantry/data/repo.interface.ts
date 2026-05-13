import {
  PantryService,
  PantryRegistration,
  PantryServiceFilter,
  PantryRegistrationRequest
} from '../types';

export interface PantryRepository {
  // Pantry services operations
  listServices(filter?: PantryServiceFilter): Promise<PantryService[]>;
  getService(id: string): Promise<PantryService | null>;

  // Pantry registration operations
  listRegistrations(userId?: string): Promise<PantryRegistration[]>;
  getRegistration(id: string): Promise<PantryRegistration | null>;
  registerForService(request: PantryRegistrationRequest): Promise<PantryRegistration>;
  updateRegistration(id: string, data: Partial<PantryRegistration>): Promise<PantryRegistration>;
  cancelRegistration(id: string): Promise<void>;
}