import { User } from '@/types';

interface MockUser {
  id: string;
  email: string;
  password: string;
  firstName: string;
  phone: string;
  role: string;
  profileComplete: boolean;
}

class MockAuthService {
  private mockUsers: MockUser[] = [];
  private currentUser: User | null = null;

  constructor() {
    // Load mock users from localStorage
    this.loadMockUsers();
  }

  private loadMockUsers() {
    const stored = localStorage.getItem('mockUsers');
    if (stored) {
      this.mockUsers = JSON.parse(stored);
    } else {
      // Create some default test users
      this.mockUsers = [
        {
          id: 'test-user-1',
          email: 'user@test.com',
          password: 'password123',
          firstName: 'Test',
          phone: '555-1234',
          role: 'user',
          profileComplete: true
        },
        {
          id: 'admin-user-1',
          email: 'admin@test.com',
          password: 'admin123',
          firstName: 'Admin',
          phone: '555-5678',
          role: 'admin',
          profileComplete: true
        },
        {
          id: 'pending-user-1',
          email: 'pending@test.com',
          password: 'pending123',
          firstName: 'Pending',
          phone: '555-9999',
          role: 'pending_user',
          profileComplete: false
        }
      ];
      this.saveMockUsers();
    }
  }

  private saveMockUsers() {
    localStorage.setItem('mockUsers', JSON.stringify(this.mockUsers));
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    phone: string;
  }): Promise<boolean> {
    // Check if user already exists
    const existingUser = this.mockUsers.find(u => u.email === userData.email);
    if (existingUser) {
      return false;
    }

    // Create new user with pending_user role
    const newUser: MockUser = {
      id: `user-${Date.now()}`,
      email: userData.email,
      password: userData.password,
      firstName: userData.firstName,
      phone: userData.phone,
      role: 'pending_user',
      profileComplete: false
    };

    this.mockUsers.push(newUser);
    this.saveMockUsers();

    // Also save to mockUserRoles for consistency
    const mockRoles = JSON.parse(localStorage.getItem('mockUserRoles') || '{}');
    mockRoles[newUser.id] = 'pending_user';
    localStorage.setItem('mockUserRoles', JSON.stringify(mockRoles));

    return true;
  }

  async login(email: string, password: string): Promise<User | null> {
    const user = this.mockUsers.find(
      u => u.email === email && u.password === password
    );

    if (!user) {
      return null;
    }

    // Create a User object from MockUser
    const authUser: User = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: '',
      phone: user.phone,
      dateOfBirth: '',
      gender: '',
      address: {
        street: '',
        city: '',
        state: '',
        zip: ''
      },
      preferredLanguage: 'english',
      emergencyContact: {
        name: '',
        phone: '',
        relationship: ''
      },
      volunteerAvailability: [],
      interests: [],
      role: user.role,
      waiverSigned: false,
      waiverSignedDate: '',
      waiverExpiration: ''
    };

    // Store current user in session
    this.currentUser = authUser;
    sessionStorage.setItem('mockCurrentUser', JSON.stringify(authUser));

    return authUser;
  }

  async logout(): Promise<void> {
    this.currentUser = null;
    sessionStorage.removeItem('mockCurrentUser');
  }

  async getCurrentUser(): Promise<User | null> {
    if (this.currentUser) {
      return this.currentUser;
    }

    // Try to get from session storage
    const stored = sessionStorage.getItem('mockCurrentUser');
    if (stored) {
      this.currentUser = JSON.parse(stored);
      return this.currentUser;
    }

    return null;
  }

  async updateUserRole(userId: string, role: string): Promise<boolean> {
    const user = this.mockUsers.find(u => u.id === userId);
    if (user) {
      user.role = role;
      if (role === 'user') {
        user.profileComplete = true;
      }
      this.saveMockUsers();

      // Update mockUserRoles as well
      const mockRoles = JSON.parse(localStorage.getItem('mockUserRoles') || '{}');
      mockRoles[userId] = role;
      localStorage.setItem('mockUserRoles', JSON.stringify(mockRoles));

      // Update current user if it's the same user
      if (this.currentUser && this.currentUser.id === userId) {
        this.currentUser.role = role;
        sessionStorage.setItem('mockCurrentUser', JSON.stringify(this.currentUser));
      }

      return true;
    }
    return false;
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null || sessionStorage.getItem('mockCurrentUser') !== null;
  }
}

export const mockAuthService = new MockAuthService();