import { LocationRepository } from './repo.interface';
import { Location, CreateLocationDTO, UpdateLocationDTO } from '../types';

const mockLocations: Location[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Kansas City Dream Center',
    street_address: '1000 E 11th St',
    address_line_2: 'Suite 200',
    city: 'Kansas City',
    state: 'Missouri',
    postal_code: '64106',
    country: 'USA',
    created_at: '2025-09-15T10:30:00Z'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    title: 'Community Outreach Center',
    street_address: '2500 Main St',
    address_line_2: null,
    city: 'Kansas City',
    state: 'Missouri',
    postal_code: '64108',
    country: 'USA',
    created_at: '2025-09-10T14:20:00Z'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    title: 'North Campus Ministry',
    street_address: '3500 Broadway Blvd',
    address_line_2: 'Building A',
    city: 'Kansas City',
    state: 'Missouri',
    postal_code: '64111',
    country: 'USA',
    created_at: '2025-10-04T16:45:00Z'
  }
];

class MockLocationRepository implements LocationRepository {
  private locations: Location[] = [...mockLocations];

  async getAll(): Promise<Location[]> {
    await this.simulateDelay();
    return [...this.locations];
  }

  async getById(id: string): Promise<Location> {
    await this.simulateDelay();
    const location = this.locations.find(l => l.id === id);
    if (!location) {
      throw new Error(`Location with id ${id} not found`);
    }
    return { ...location };
  }

  async create(data: CreateLocationDTO): Promise<Location> {
    await this.simulateDelay();
    const newLocation: Location = {
      id: `550e8400-e29b-41d4-a716-${Date.now()}`,
      title: data.title,
      street_address: data.street_address || null,
      address_line_2: data.address_line_2 || null,
      city: data.city || null,
      state: data.state || null,
      postal_code: data.postal_code || null,
      country: data.country || 'USA',
      created_at: new Date().toISOString()
    };
    this.locations.push(newLocation);
    return { ...newLocation };
  }

  async update(id: string, data: UpdateLocationDTO): Promise<Location> {
    await this.simulateDelay();
    const index = this.locations.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error(`Location with id ${id} not found`);
    }
    this.locations[index] = {
      ...this.locations[index],
      ...data
    };
    return { ...this.locations[index] };
  }

  async delete(id: string): Promise<void> {
    await this.simulateDelay();
    const index = this.locations.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error(`Location with id ${id} not found`);
    }
    this.locations.splice(index, 1);
  }

  private simulateDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 100));
  }
}

export const mockLocationRepository = new MockLocationRepository();