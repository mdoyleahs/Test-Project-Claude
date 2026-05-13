import { IAuthRepository } from './repo.interface';
import { AuthUser, LoginCredentials, RegisterData, Profile } from '../types';

/**
 * Mock Auth Repository Implementation
 * Used for development and testing without backend
 */
export class MockAuthRepository implements IAuthRepository {
  private mockUsers: Map<string, AuthUser> = new Map();
  private mockProfiles: Map<string, Profile> = new Map();
  private currentUser: AuthUser | null = null;

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Create test users
    const testUser: AuthUser = {
      id: 'test-user-1',
      email: 'user@test.com',
      username: 'testuser',
      first_name: 'Test',
      last_name: 'User',
      role: 'user',
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const adminUser: AuthUser = {
      id: 'admin-user-1',
      email: 'admin@test.com',
      username: 'adminuser',
      first_name: 'Admin',
      last_name: 'User',
      role: 'super_admin',
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.mockUsers.set(testUser.email, testUser);
    this.mockUsers.set(adminUser.email, adminUser);

    // Create mock profiles
    const testProfile: Profile = {
      id: testUser.id,
      person_id: 'person-1',
      preferred_language: 'english',
      has_volunteered_before: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.mockProfiles.set(testUser.id, testProfile);
  }

  async login(credentials: LoginCredentials) {
    const { email } = credentials;
    const user = this.mockUsers.get(email);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    this.currentUser = user;

    // Store in localStorage for persistence
    localStorage.setItem('mockAuthUser', JSON.stringify(user));

    return {
      user,
      access: 'mock-access-token-' + Date.now(),
      refresh: 'mock-refresh-token-' + Date.now()
    };
  }

  async logout() {
    this.currentUser = null;
    localStorage.removeItem('mockAuthUser');
  }

  async register(data: RegisterData) {
    if (this.mockUsers.has(data.email)) {
      throw new Error('Email already exists');
    }

    const newUser: AuthUser = {
      id: 'user-' + Date.now(),
      email: data.email,
      username: data.email.split('@')[0],
      first_name: data.first_name,
      last_name: data.last_name,
      role: 'user',
      is_active: true,
      email_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.mockUsers.set(data.email, newUser);
    this.currentUser = newUser;

    localStorage.setItem('mockAuthUser', JSON.stringify(newUser));

    return {
      user: newUser,
      access: 'mock-access-token-' + Date.now(),
      refresh: 'mock-refresh-token-' + Date.now()
    };
  }

  async refreshToken(refreshToken: string) {
    if (!this.currentUser) {
      throw new Error('Not authenticated');
    }

    return {
      access: 'mock-access-token-' + Date.now(),
      refresh: 'mock-refresh-token-' + Date.now()
    };
  }

  async getCurrentUser() {
    if (!this.currentUser) {
      const stored = localStorage.getItem('mockAuthUser');
      if (stored) {
        this.currentUser = JSON.parse(stored);
      }
    }
    return this.currentUser;
  }

  async getUserProfile(userId: string) {
    return this.mockProfiles.get(userId) || null;
  }

  async updateProfile(userId: string, data: Partial<Profile>) {
    const profile = this.mockProfiles.get(userId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    const updated = {
      ...profile,
      ...data,
      updated_at: new Date().toISOString()
    };

    this.mockProfiles.set(userId, updated);
    return updated;
  }

  async completeProfile(data: Partial<Profile>) {
    if (!this.currentUser) {
      throw new Error('Not authenticated');
    }

    const profile: Profile = {
      id: this.currentUser.id,
      person_id: 'person-' + Date.now(),
      preferred_language: data.preferred_language || 'english',
      has_volunteered_before: data.has_volunteered_before || false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...data
    };

    this.mockProfiles.set(this.currentUser.id, profile);
    return profile;
  }

  async resetPassword(email: string) {
    if (!this.mockUsers.has(email)) {
      // Don't reveal if email exists
      console.log('Password reset requested for:', email);
    }
  }

  async updatePassword(oldPassword: string, newPassword: string) {
    if (!this.currentUser) {
      throw new Error('Not authenticated');
    }
    console.log('Password updated (mock)');
  }

  async confirmEmail(token: string) {
    if (this.currentUser) {
      this.currentUser.email_verified = true;
      localStorage.setItem('mockAuthUser', JSON.stringify(this.currentUser));
    }
  }

  async getUserRoles(userId: string) {
    const user = Array.from(this.mockUsers.values()).find(u => u.id === userId);
    return user ? [user.role] : [];
  }

  async hasPermission(permission: string) {
    if (!this.currentUser) return false;

    // Simple role-based check for mock
    if (this.currentUser.role === 'super_admin') return true;
    if (this.currentUser.role === 'developers') return true;

    return false;
  }
}