import { UserRepository } from './repo.interface';
import { User, CreateUserDTO, UpdateUserDTO, UserFilters, PasswordResetDTO, BulkUserAction } from '../types';

const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@kcdreamcenter.org',
    firstName: 'John',
    lastName: 'Smith',
    phone: '(816) 555-0101',
    role: 'admin',
    isActive: true,
    permissions: ['users.manage', 'settings.manage', 'reports.view'],
    department: 'Administration',
    position: 'Executive Director',
    avatarUrl: '/avatars/john-smith.jpg',
    lastLoginAt: new Date('2024-03-15T10:30:00'),
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2024-03-15')
  },
  {
    id: '2',
    email: 'sarah.johnson@kcdreamcenter.org',
    firstName: 'Sarah',
    lastName: 'Johnson',
    phone: '(816) 555-0102',
    role: 'staff',
    isActive: true,
    permissions: ['volunteers.manage', 'events.manage'],
    department: 'Programs',
    position: 'Program Manager',
    lastLoginAt: new Date('2024-03-16T08:00:00'),
    createdAt: new Date('2023-02-15'),
    updatedAt: new Date('2024-03-16')
  },
  {
    id: '3',
    email: 'mike.wilson@gmail.com',
    firstName: 'Mike',
    lastName: 'Wilson',
    phone: '(816) 555-0103',
    role: 'volunteer',
    isActive: true,
    permissions: ['events.view', 'schedule.view'],
    department: 'Outreach',
    lastLoginAt: new Date('2024-03-14T14:20:00'),
    createdAt: new Date('2023-06-10'),
    updatedAt: new Date('2024-03-14')
  },
  {
    id: '4',
    email: 'emily.brown@yahoo.com',
    firstName: 'Emily',
    lastName: 'Brown',
    role: 'member',
    isActive: false,
    permissions: ['profile.edit'],
    createdAt: new Date('2023-09-20'),
    updatedAt: new Date('2024-01-10')
  }
];

class MockUserRepository implements UserRepository {
  private users: User[] = [...mockUsers];

  async getAll(filters?: UserFilters): Promise<User[]> {
    await this.simulateDelay();
    let result = [...this.users];

    if (filters) {
      if (filters.role) {
        result = result.filter(u => u.role === filters.role);
      }
      if (filters.department) {
        result = result.filter(u => u.department === filters.department);
      }
      if (filters.isActive !== undefined) {
        result = result.filter(u => u.isActive === filters.isActive);
      }
      if (filters.search) {
        const search = filters.search.toLowerCase();
        result = result.filter(u => 
          u.firstName.toLowerCase().includes(search) ||
          u.lastName.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search)
        );
      }
    }

    return result;
  }

  async getById(id: string): Promise<User> {
    await this.simulateDelay();
    const user = this.users.find(u => u.id === id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    return { ...user };
  }

  async create(data: CreateUserDTO): Promise<User> {
    await this.simulateDelay();
    const newUser: User = {
      ...data,
      id: `${this.users.length + 1}`,
      isActive: true,
      permissions: data.permissions || ['profile.edit'],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(newUser);
    return { ...newUser };
  }

  async update(id: string, data: UpdateUserDTO): Promise<User> {
    await this.simulateDelay();
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }
    this.users[index] = {
      ...this.users[index],
      ...data,
      updatedAt: new Date()
    };
    return { ...this.users[index] };
  }

  async delete(id: string): Promise<void> {
    await this.simulateDelay();
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }
    this.users.splice(index, 1);
  }

  async softDelete(id: string, reason?: string): Promise<{ success: boolean; message: string; email: string }> {
    await this.simulateDelay();
    const user = this.users.find(u => u.id === id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    // Mock soft delete - just return success
    return {
      success: true,
      message: 'User soft deleted successfully (mock)',
      email: user.email
    };
  }

  async reactivate(id: string): Promise<{ success: boolean; message: string; email: string }> {
    await this.simulateDelay();
    const user = this.users.find(u => u.id === id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    // Mock reactivation - just return success
    return {
      success: true,
      message: 'User reactivated successfully (mock)',
      email: user.email
    };
  }

  async bulkAction(action: BulkUserAction): Promise<void> {
    await this.simulateDelay();
    
    for (const userId of action.userIds) {
      const index = this.users.findIndex(u => u.id === userId);
      if (index !== -1) {
        switch (action.action) {
          case 'activate':
            this.users[index].isActive = true;
            break;
          case 'deactivate':
            this.users[index].isActive = false;
            break;
          case 'delete':
            this.users.splice(index, 1);
            break;
          case 'assignRole':
            if (action.role) {
              this.users[index].role = action.role;
            }
            break;
        }
        if (action.action !== 'delete') {
          this.users[index].updatedAt = new Date();
        }
      }
    }
  }

  async resetPassword(data: PasswordResetDTO): Promise<void> {
    await this.simulateDelay();
    const user = this.users.find(u => u.id === data.userId);
    if (!user) {
      throw new Error(`User with id ${data.userId} not found`);
    }
    // In real implementation, would handle password reset
    console.log('Password reset for user:', data.userId);
  }

  async toggleActive(id: string, isActive: boolean): Promise<User> {
    await this.simulateDelay();
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }
    this.users[index] = {
      ...this.users[index],
      isActive,
      updatedAt: new Date()
    };
    return { ...this.users[index] };
  }

  async updatePermissions(id: string, permissions: string[]): Promise<User> {
    await this.simulateDelay();
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }
    this.users[index] = {
      ...this.users[index],
      permissions,
      updatedAt: new Date()
    };
    return { ...this.users[index] };
  }

  private simulateDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 100));
  }
}

export const mockUserRepository = new MockUserRepository();