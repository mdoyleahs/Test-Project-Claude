import { User } from '@/types';
import { handleServiceError } from './index';

class AuthService {
  private currentUser: User | null = null;
  private authListeners: ((user: User | null) => void)[] = [];

  constructor() {
    // Auth is now handled by Django through AuthContext
  }

  onAuthStateChange(callback: (user: User | null) => void) {
    this.authListeners.push(callback);
    return () => {
      this.authListeners = this.authListeners.filter(l => l !== callback);
    };
  }

  async getCurrentUser(): Promise<User | null> {
    // This should be replaced with Django API calls
    return this.currentUser;
  }

  async getUserProfile(userId: string): Promise<User | null> {
    // This should be replaced with Django API calls
    return null;
  }

  async login(email: string, password: string): Promise<User | null> {
    try {
      // This is now handled by AuthContext and Django
      console.log('Login should be handled by AuthContext');
      return null;
    } catch (error) {
      throw handleServiceError(error, 'Failed to login');
    }
  }

  async logout(): Promise<void> {
    try {
      // This is now handled by AuthContext and Django
      console.log('Logout should be handled by AuthContext');
      this.currentUser = null;
      this.authListeners.forEach(listener => listener(null));
    } catch (error) {
      throw handleServiceError(error, 'Failed to logout');
    }
  }

  async register(userData: any): Promise<User | null> {
    try {
      // This is now handled by AuthContext and Django
      console.log('Registration should be handled by AuthContext');
      return null;
    } catch (error) {
      throw handleServiceError(error, 'Failed to register');
    }
  }

  async resetPassword(email: string): Promise<boolean> {
    try {
      // This should be replaced with Django API calls
      console.log('Password reset should be handled by Django');
      return false;
    } catch (error) {
      throw handleServiceError(error, 'Failed to reset password');
    }
  }

  async updatePassword(newPassword: string): Promise<boolean> {
    try {
      // This should be replaced with Django API calls
      console.log('Password update should be handled by Django');
      return false;
    } catch (error) {
      throw handleServiceError(error, 'Failed to update password');
    }
  }
}

const authService = new AuthService();
export { authService };
export default authService;