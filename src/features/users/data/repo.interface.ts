/**
 * User Repository Interface
 * Matches available backend endpoints from /backend/apps/users/API_DOCUMENTATION.md
 *
 * IMPORTANT: Only includes endpoints that actually exist in the backend API
 */

import {
  User,
  UserListItem,
  CreateUserDTO,
  UpdateUserDTO,
  UserFilters,
  Role,
  UserRole,
  CreateUserRoleDTO,
  UpdateUserRoleDTO,
  UserEmergencyContact,
  CommunicationPreference,
  UpdateCommunicationPreferencesDTO,
  UpdateProfileDTO,
  UpdatePersonDTO
} from '../types';

export interface UserRepository {
  // ============================================================================
  // User Endpoints (Available in backend)
  // ============================================================================

  /**
   * GET /api/users/users/ - List all users
   * Staff can see all, regular users see only themselves
   */
  getAll(filters?: UserFilters): Promise<UserListItem[]>;

  /**
   * GET /api/users/users/me/ - Get current authenticated user
   */
  getCurrentUser(): Promise<User>;

  /**
   * GET /api/users/users/{id}/ - Get user detail with profile
   */
  getById(id: string): Promise<User>;

  /**
   * POST /api/users/users/ - Create new user
   */
  create(data: CreateUserDTO): Promise<User>;

  /**
   * PATCH /api/users/users/{id}/update/ - Update user (partial update)
   */
  update(id: string, data: UpdateUserDTO): Promise<User>;

  /**
   * DELETE /api/users/users/{id}/ - Delete user
   */
  delete(id: string): Promise<void>;

  /**
   * POST /api/auth/delete-account/ - Soft delete user account
   */
  softDelete(id: string, reason?: string): Promise<{ success: boolean; message: string; email: string }>;

  /**
   * POST /api/auth/admin/reactivate-account/{id}/ - Reactivate soft-deleted user
   */
  reactivate(id: string): Promise<{ success: boolean; message: string; email: string }>;

  // ============================================================================
  // Profile Endpoints (Available in backend)
  // ============================================================================

  /**
   * PATCH /api/users/users/{id}/profile/update/ - Update user profile
   */
  updateProfile(userId: string, data: UpdateProfileDTO): Promise<User>;

  /**
   * PATCH /api/users/users/{id}/person/update/ - Update person data
   */
  updatePerson(userId: string, data: UpdatePersonDTO): Promise<User>;

  // ============================================================================
  // Communication Preferences Endpoints (Available in backend)
  // ============================================================================

  /**
   * GET /api/users/users/{id}/preferences/ - Get communication preferences
   */
  getPreferences(userId: string): Promise<CommunicationPreference>;

  /**
   * PATCH /api/users/users/{id}/preferences/update/ - Update preferences
   */
  updatePreferences(userId: string, data: UpdateCommunicationPreferencesDTO): Promise<CommunicationPreference>;

  // ============================================================================
  // Role Endpoints (Available in backend)
  // ============================================================================

  /**
   * GET /api/users/roles/ - List available roles (staff only)
   */
  getRoles(): Promise<Role[]>;

  /**
   * GET /api/users/users/{id}/roles/ - List user's assigned roles
   */
  getUserRoles(userId: string): Promise<UserRole[]>;

  /**
   * POST /api/users/users/{id}/roles/ - Assign role to user (staff only)
   */
  assignRole(userId: string, data: CreateUserRoleDTO): Promise<UserRole>;

  /**
   * PATCH /api/users/users/{id}/roles/{roleId}/ - Update user role (staff only)
   */
  updateUserRole(userId: string, roleId: string, data: UpdateUserRoleDTO): Promise<UserRole>;

  // ============================================================================
  // Emergency Contacts Endpoints (Available in backend)
  // ============================================================================

  /**
   * GET /api/users/users/{id}/emergency-contacts/ - List emergency contacts
   */
  getEmergencyContacts(userId: string): Promise<UserEmergencyContact[]>;
}
