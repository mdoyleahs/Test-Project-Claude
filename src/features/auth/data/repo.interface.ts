import { AuthUser, LoginCredentials, RegisterData, Profile } from '../types';

/**
 * Auth Repository Interface
 * Defines all auth-related data operations
 */
export interface IAuthRepository {
  // Authentication
  login(credentials: LoginCredentials): Promise<{ user: AuthUser; access: string; refresh: string }>;
  logout(): Promise<void>;
  register(data: RegisterData): Promise<{ user: AuthUser; access: string; refresh: string }>;
  refreshToken(refreshToken: string): Promise<{ access: string; refresh: string }>;

  // User Management
  getCurrentUser(): Promise<AuthUser | null>;
  getUserProfile(userId: string): Promise<Profile | null>;
  updateProfile(userId: string, data: Partial<Profile>): Promise<Profile>;
  completeProfile(data: Partial<Profile>): Promise<Profile>;

  // Password Management
  resetPassword(email: string): Promise<void>;
  updatePassword(oldPassword: string, newPassword: string): Promise<void>;
  confirmEmail(token: string): Promise<void>;

  // Role Management
  getUserRoles(userId: string): Promise<string[]>;
  hasPermission(permission: string): Promise<boolean>;
}