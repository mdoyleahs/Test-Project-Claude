import { Location, CreateLocationDTO, UpdateLocationDTO } from '../types';

export interface LocationRepository {
  getAll(): Promise<Location[]>;
  getById(id: string): Promise<Location>;
  create(data: CreateLocationDTO): Promise<Location>;
  update(id: string, data: UpdateLocationDTO): Promise<Location>;
  delete(id: string): Promise<void>;
}